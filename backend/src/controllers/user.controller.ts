import { Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { CustomRequest } from '../types';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export const getUsers = async (req: CustomRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(users);
  } catch (error) {
    logger.error('Get users error', error);
    return res.status(500).json({ error: 'Failed to retrieve users.' });
  }
};

export const createUser = async (req: CustomRequest, res: Response) => {
  const { email, password, fullName, role } = req.body;

  if (!email || !password || !fullName || !role) {
    return res.status(400).json({ error: 'All fields are required (email, password, fullName, role).' });
  }

  if (!Object.values(Role).includes(role)) {
    return res.status(400).json({ error: 'Invalid user role.' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        email,
        fullName,
        passwordHash,
        role: role as Role,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    });

    await logger.audit(
      req.user?.id || null,
      'USER_CREATE',
      `Admin created user ${email} with role ${role}.`,
      req.ip
    );

    return res.status(201).json(newUser);
  } catch (error) {
    logger.error('Create user error', error);
    return res.status(500).json({ error: 'Failed to create user.' });
  }
};

export const updateUser = async (req: CustomRequest, res: Response) => {
  const { id } = req.params;
  const { email, fullName, role, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const updateData: any = {};
    if (email) updateData.email = email;
    if (fullName) updateData.fullName = fullName;
    if (role) {
      if (!Object.values(Role).includes(role)) {
        return res.status(400).json({ error: 'Invalid user role.' });
      }
      updateData.role = role as Role;
    }
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    });

    await logger.audit(
      req.user?.id || null,
      'USER_UPDATE',
      `Admin updated user account details for ${updatedUser.email}.`,
      req.ip
    );

    return res.json(updatedUser);
  } catch (error) {
    logger.error('Update user error', error);
    return res.status(500).json({ error: 'Failed to update user.' });
  }
};

export const deleteUser = async (req: CustomRequest, res: Response) => {
  const { id } = req.params;

  if (req.user?.id === id) {
    return res.status(400).json({ error: 'Self-deletion is not permitted.' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Delete jump records or disconnect? We have schemas where deleting users might conflict with foreign keys.
    // To be safe and clean, let's delete their audit logs / records or return error if they have dependencies.
    const recordCount = await prisma.jumpRecord.count({
      where: { jumperId: id },
    });
    if (recordCount > 0) {
      return res.status(400).json({ error: 'Cannot delete user because they have associated jump records.' });
    }

    await prisma.user.delete({ where: { id } });

    await logger.audit(
      req.user?.id || null,
      'USER_DELETE',
      `Admin deleted user ${user.email}.`,
      req.ip
    );

    return res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    logger.error('Delete user error', error);
    return res.status(500).json({ error: 'Failed to delete user.' });
  }
};
