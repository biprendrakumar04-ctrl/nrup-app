import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CustomRequest } from '../types';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export const getAudits = async (req: CustomRequest, res: Response) => {
  try {
    const audits = await prisma.auditLog.findMany({
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(audits);
  } catch (error) {
    logger.error('Get audit logs error', error);
    return res.status(500).json({ error: 'Failed to retrieve audit logs.' });
  }
};
