import { Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { CustomRequest, UserPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'LJRMS_SUPER_SECRET_KEY';

export const authMiddleware = (req: CustomRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as UserPayload;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
};
