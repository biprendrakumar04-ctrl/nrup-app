import { Response } from 'express';
import { PrismaClient, RecordStatus, ServiceStatus } from '@prisma/client';
import { CustomRequest } from '../types';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export const getRecords = async (req: CustomRequest, res: Response) => {
  const { search, status, mode, startDate, endDate } = req.query;

  try {
    const whereClause: any = {};

    // Filter by status
    if (status) {
      whereClause.status = status as RecordStatus;
    }

    // Filter by mode in associated profile
    if (mode) {
      whereClause.profile = {
        mode: mode,
      };
    }

    // Filter by date range
    if (startDate || endDate) {
      whereClause.jumpDate = {};
      if (startDate) {
        whereClause.jumpDate.gte = new Date(startDate as string);
      }
      if (endDate) {
        whereClause.jumpDate.lte = new Date(endDate as string);
      }
    }

    // Global text search across Jumper name, ORDO name, System serial number, or Profile name
    if (search) {
      const searchStr = search as string;
      whereClause.OR = [
        { jumper: { fullName: { contains: searchStr, mode: 'insensitive' } } },
        { ordo: { fullName: { contains: searchStr, mode: 'insensitive' } } },
        { system: { serialNumber: { contains: searchStr, mode: 'insensitive' } } },
        { profile: { name: { contains: searchStr, mode: 'insensitive' } } },
      ];
    }

    const records = await prisma.jumpRecord.findMany({
      where: whereClause,
      include: {
        jumper: { select: { id: true, fullName: true, email: true } },
        system: { select: { id: true, serialNumber: true, name: true } },
        profile: { select: { id: true, name: true, mode: true, exitAltitude: true, dayNight: true } },
        ordo: { select: { id: true, fullName: true } },
      },
      orderBy: { jumpDate: 'desc' },
    });

    return res.json(records);
  } catch (error) {
    logger.error('Get records error', error);
    return res.status(500).json({ error: 'Failed to retrieve jump records.' });
  }
};

export const createRecord = async (req: CustomRequest, res: Response) => {
  const { jumperId, systemId, profileId, status, notes, liveSessionId } = req.body;

  if (!jumperId || !systemId || !profileId || !status) {
    return res.status(400).json({ error: 'Jumper, System, Profile, and Status are required.' });
  }

  if (!Object.values(RecordStatus).includes(status)) {
    return res.status(400).json({ error: 'Invalid record status.' });
  }

  try {
    // Check Jumper exists and is a TEST_JUMPER
    const jumper = await prisma.user.findUnique({ where: { id: jumperId } });
    if (!jumper || jumper.role !== 'TEST_JUMPER') {
      return res.status(400).json({ error: 'Selected jumper is invalid or does not have TEST_JUMPER role.' });
    }

    // Check System serviceability: Safety constraint!
    const system = await prisma.jumpSystem.findUnique({ where: { id: systemId } });
    if (!system) {
      return res.status(400).json({ error: 'Selected jump system does not exist.' });
    }
    if (system.overallStatus === ServiceStatus.UNSERVICEABLE) {
      return res.status(400).json({ 
        error: `Safety Alert: System ${system.serialNumber} is currently UNSERVICEABLE and cannot be used for a jump.` 
      });
    }

    // Check Profile exists
    const profile = await prisma.jumpProfile.findUnique({ where: { id: profileId } });
    if (!profile) {
      return res.status(400).json({ error: 'Selected jump profile does not exist.' });
    }

    const record = await prisma.jumpRecord.create({
      data: {
        jumperId,
        systemId,
        profileId,
        ordoId: req.user?.id || '',
        status: status as RecordStatus,
        notes,
        liveSessionId: liveSessionId || null,
        jumpDate: new Date(),
      },
      include: {
        jumper: { select: { id: true, fullName: true } },
        system: { select: { id: true, serialNumber: true } },
        profile: { select: { id: true, name: true, mode: true } },
      },
    });

    await logger.audit(
      req.user?.id || null,
      'RECORD_CREATE',
      `Logged jump for ${jumper.fullName} using system ${system.serialNumber} (Status: ${status}).`,
      req.ip
    );

    return res.status(201).json(record);
  } catch (error) {
    logger.error('Create record error', error);
    return res.status(500).json({ error: 'Failed to create jump record.' });
  }
};

export const getStats = async (req: CustomRequest, res: Response) => {
  try {
    // 1. Total Jumps
    const totalJumps = await prisma.jumpRecord.count();

    // 2. Systems status count (Total 16)
    const systems = await prisma.jumpSystem.findMany({ select: { overallStatus: true } });
    const serviceableCount = systems.filter(s => s.overallStatus === ServiceStatus.SERVICEABLE).length;
    const systemServiceabilityRate = systems.length > 0 ? Math.round((serviceableCount / systems.length) * 100) : 0;

    // 3. Test Jumpers count
    const activeJumpers = await prisma.user.count({ where: { role: 'TEST_JUMPER' } });

    // 4. Incident counts
    const incidents = await prisma.jumpRecord.count({ where: { status: RecordStatus.INCIDENT } });

    // 5. Recent Jumps (last 5)
    const recentJumps = await prisma.jumpRecord.findMany({
      take: 5,
      include: {
        jumper: { select: { fullName: true } },
        system: { select: { serialNumber: true } },
        profile: { select: { name: true, mode: true } },
      },
      orderBy: { jumpDate: 'desc' },
    });

    // 6. Systems Usage Breakdown
    const systemUsage = await prisma.jumpSystem.findMany({
      select: {
        serialNumber: true,
        _count: {
          select: { jumpRecords: true }
        }
      },
      orderBy: { serialNumber: 'asc' }
    });
    const systemUsageData = systemUsage.map(s => ({
      serialNumber: s.serialNumber,
      jumps: s._count.jumpRecords,
    }));

    // 7. Profile Mode Distribution
    const records = await prisma.jumpRecord.findMany({
      include: { profile: { select: { mode: true } } }
    });
    
    const modeCounts: { [key: string]: number } = {
      RIPCORD_MAIN: 0,
      BOC: 0,
      DOBSL: 0,
      DROGUE_BOC: 0,
      DROGUE_SL: 0,
    };
    records.forEach(r => {
      if (r.profile && r.profile.mode) {
        modeCounts[r.profile.mode] = (modeCounts[r.profile.mode] || 0) + 1;
      }
    });
    const modeDistribution = Object.keys(modeCounts).map(mode => ({
      name: mode.replace('_', ' '),
      value: modeCounts[mode],
    }));

    // 8. Jumps Trend (last 6 months - mocked monthly bins or actual database dates)
    // For simplicity of visual charts, let's group by month of jumpDate
    const trendsRaw = await prisma.jumpRecord.findMany({
      select: { jumpDate: true },
      orderBy: { jumpDate: 'asc' }
    });
    const trendMap: { [key: string]: number } = {};
    trendsRaw.forEach(t => {
      const month = t.jumpDate.toLocaleString('default', { month: 'short', year: '2-digit' });
      trendMap[month] = (trendMap[month] || 0) + 1;
    });
    
    const trendData = Object.keys(trendMap).map(key => ({
      month: key,
      jumps: trendMap[key],
    }));

    return res.json({
      summary: {
        totalJumps,
        systemServiceabilityRate,
        activeJumpers,
        incidents,
      },
      recentJumps,
      systemUsage: systemUsageData,
      modeDistribution,
      trends: trendData,
    });
  } catch (error) {
    logger.error('Get statistics error', error);
    return res.status(500).json({ error: 'Failed to aggregate statistics.' });
  }
};
