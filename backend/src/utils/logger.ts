import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const logger = {
  info: (message: string, ...meta: any[]) => {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`, ...meta);
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${new Date().toISOString()}: ${message}`, error || '');
  },
  warn: (message: string, ...meta: any[]) => {
    console.warn(`[WARN] ${new Date().toISOString()}: ${message}`, ...meta);
  },
  
  // Method to automatically record audit logs in the DB
  audit: async (userId: string | null, action: string, details: string, ipAddress?: string) => {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          action,
          details,
          ipAddress: ipAddress || '127.0.0.1',
        },
      });
      console.log(`[AUDIT] User: ${userId || 'System'} | Action: ${action} | Details: ${details}`);
    } catch (err) {
      console.error('[AUDIT_ERROR] Failed to record audit log:', err);
    }
  }
};
