import { Request } from 'express';
import { Role } from '@prisma/client';

export interface UserPayload {
  id: string;
  email: string;
  role: Role;
  fullName: string;
}

export interface CustomRequest extends Request {
  user?: UserPayload;
}
