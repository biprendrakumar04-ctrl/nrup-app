import { Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { CustomRequest } from '../types';

export const requireRole = (allowedRoles: Role[]) => {
  return (req: CustomRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized. Please authenticate.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: `Forbidden. You do not have permissions to access this resources. Required: [${allowedRoles.join(', ')}]` 
      });
    }

    next();
  };
};
