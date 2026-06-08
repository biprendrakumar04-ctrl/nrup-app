import { Response } from 'express';
import { PrismaClient, SessionStatus } from '@prisma/client';
import { CustomRequest } from '../types';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export const getActiveSession = async (req: CustomRequest, res: Response) => {
  try {
    const session = await prisma.liveSession.findFirst({
      where: { status: SessionStatus.ACTIVE },
      include: {
        ordo: { select: { fullName: true } },
        jumpRecords: {
          include: {
            jumper: { select: { fullName: true } },
            system: { select: { serialNumber: true } },
            profile: { select: { name: true, mode: true, exitAltitude: true } },
          },
          orderBy: { jumpDate: 'desc' },
        },
      },
    });
    return res.json(session);
  } catch (error) {
    logger.error('Get active session error', error);
    return res.status(500).json({ error: 'Failed to retrieve active session.' });
  }
};

export const startSession = async (req: CustomRequest, res: Response) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Session title is required.' });
  }

  try {
    // Check if there is already an active session
    const existingActive = await prisma.liveSession.findFirst({
      where: { status: SessionStatus.ACTIVE },
    });

    if (existingActive) {
      return res.status(400).json({ error: 'There is already an active live session. Close it before starting a new one.' });
    }

    const session = await prisma.liveSession.create({
      data: {
        title,
        status: SessionStatus.ACTIVE,
        ordoId: req.user?.id || '',
        startedAt: new Date(),
      },
    });

    await logger.audit(
      req.user?.id || null,
      'LIVE_SESSION_START',
      `ORDO started live session: "${title}" (Session ID: ${session.id}).`,
      req.ip
    );

    return res.status(201).json(session);
  } catch (error) {
    logger.error('Start session error', error);
    return res.status(500).json({ error: 'Failed to start live session.' });
  }
};

export const endSession = async (req: CustomRequest, res: Response) => {
  const { id } = req.params;

  try {
    const session = await prisma.liveSession.findUnique({ where: { id } });
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    if (session.status === SessionStatus.COMPLETED) {
      return res.status(400).json({ error: 'Session is already completed.' });
    }

    const updatedSession = await prisma.liveSession.update({
      where: { id },
      data: {
        status: SessionStatus.COMPLETED,
        endedAt: new Date(),
      },
    });

    await logger.audit(
      req.user?.id || null,
      'LIVE_SESSION_END',
      `ORDO closed live session: "${session.title}" (Session ID: ${session.id}).`,
      req.ip
    );

    return res.json(updatedSession);
  } catch (error) {
    logger.error('End session error', error);
    return res.status(500).json({ error: 'Failed to end live session.' });
  }
};
