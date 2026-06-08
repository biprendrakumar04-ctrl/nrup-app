import { Response } from 'express';
import { PrismaClient, JumpProfileMode, DayNightMode } from '@prisma/client';
import { CustomRequest } from '../types';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export const getProfiles = async (req: CustomRequest, res: Response) => {
  try {
    const profiles = await prisma.jumpProfile.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.json(profiles);
  } catch (error) {
    logger.error('Get profiles error', error);
    return res.status(500).json({ error: 'Failed to retrieve jump profiles.' });
  }
};

export const createProfile = async (req: CustomRequest, res: Response) => {
  const { name, mode, exitAltitude, openingAltitude, speedAc, dayNight, o2Jump, loadJump } = req.body;

  if (
    !name ||
    !mode ||
    exitAltitude === undefined ||
    openingAltitude === undefined ||
    speedAc === undefined ||
    !dayNight
  ) {
    return res.status(400).json({ error: 'Missing required profile parameters.' });
  }

  // Validate enums
  if (!Object.values(JumpProfileMode).includes(mode)) {
    return res.status(400).json({ error: 'Invalid profile mode.' });
  }
  if (!Object.values(DayNightMode).includes(dayNight)) {
    return res.status(400).json({ error: 'Invalid Day/Night specification.' });
  }

  try {
    const existing = await prisma.jumpProfile.findUnique({ where: { name } });
    if (existing) {
      return res.status(400).json({ error: 'A profile with this name already exists.' });
    }

    const newProfile = await prisma.jumpProfile.create({
      data: {
        name,
        mode: mode as JumpProfileMode,
        exitAltitude: Number(exitAltitude),
        openingAltitude: Number(openingAltitude),
        speedAc: Number(speedAc),
        dayNight: dayNight as DayNightMode,
        o2Jump: Boolean(o2Jump),
        loadJump: Boolean(loadJump),
      },
    });

    await logger.audit(
      req.user?.id || null,
      'PROFILE_CREATE',
      `Created jump profile: ${name} (Mode: ${mode}, Exit: ${exitAltitude}ft, Speed: ${speedAc}kts).`,
      req.ip
    );

    return res.status(201).json(newProfile);
  } catch (error) {
    logger.error('Create profile error', error);
    return res.status(500).json({ error: 'Failed to create jump profile.' });
  }
};
