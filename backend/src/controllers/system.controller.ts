import { Response } from 'express';
import { PrismaClient, SystemStatus, ServiceStatus } from '@prisma/client';
import { CustomRequest } from '../types';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export const getSystems = async (req: CustomRequest, res: Response) => {
  try {
    const systems = await prisma.jumpSystem.findMany({
      include: {
        inspectedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { serialNumber: 'asc' },
    });
    return res.json(systems);
  } catch (error) {
    logger.error('Get systems error', error);
    return res.status(500).json({ error: 'Failed to retrieve jump systems.' });
  }
};

export const inspectSystem = async (req: CustomRequest, res: Response) => {
  const { id } = req.params;
  const { manualStatus, ripcordStatus, controlStatus, aadStatus } = req.body;

  if (!manualStatus || !ripcordStatus || !controlStatus || !aadStatus) {
    return res.status(400).json({ error: 'All status values (manual, ripcord, control, aad) are required.' });
  }

  // Validate status enum values
  const validStatuses = Object.values(SystemStatus);
  if (
    !validStatuses.includes(manualStatus) ||
    !validStatuses.includes(ripcordStatus) ||
    !validStatuses.includes(controlStatus) ||
    !validStatuses.includes(aadStatus)
  ) {
    return res.status(400).json({ error: 'Invalid status values. Allowed: OK, SERVICE, FAILED.' });
  }

  try {
    const system = await prisma.jumpSystem.findUnique({ where: { id } });
    if (!system) {
      return res.status(404).json({ error: 'System not found.' });
    }

    // Determine overall serviceability status:
    // Serviceable if and only if all four components are OK.
    const isServiceable =
      manualStatus === SystemStatus.OK &&
      ripcordStatus === SystemStatus.OK &&
      controlStatus === SystemStatus.OK &&
      aadStatus === SystemStatus.OK;

    const overallStatus = isServiceable ? ServiceStatus.SERVICEABLE : ServiceStatus.UNSERVICEABLE;

    const updatedSystem = await prisma.jumpSystem.update({
      where: { id },
      data: {
        manualStatus,
        ripcordStatus,
        controlStatus,
        aadStatus,
        overallStatus,
        inspectedById: req.user?.id,
        lastInspectedAt: new Date(),
      },
      include: {
        inspectedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    // Record audit log
    await logger.audit(
      req.user?.id || null,
      'SYSTEM_INSPECT',
      `Inspected system ${system.serialNumber}. Overall status: ${overallStatus}. Details: M:${manualStatus}, R:${ripcordStatus}, C:${controlStatus}, A:${aadStatus}`,
      req.ip
    );

    return res.json(updatedSystem);
  } catch (error) {
    logger.error('Inspect system error', error);
    return res.status(500).json({ error: 'Failed to inspect system.' });
  }
};
