import { Response } from 'express';
import { PrismaClient, RecordStatus } from '@prisma/client';
import { CustomRequest } from '../types';
import { logger } from '../utils/logger';
import { generateRecordsPDF } from '../utils/pdf-generator';
import { generateRecordsExcel } from '../utils/excel-generator';

const prisma = new PrismaClient();

const fetchFilteredRecords = async (query: any) => {
  const { search, status, mode, startDate, endDate } = query;
  const whereClause: any = {};

  if (status) {
    whereClause.status = status as RecordStatus;
  }

  if (mode) {
    whereClause.profile = { mode };
  }

  if (startDate || endDate) {
    whereClause.jumpDate = {};
    if (startDate) {
      whereClause.jumpDate.gte = new Date(startDate as string);
    }
    if (endDate) {
      whereClause.jumpDate.lte = new Date(endDate as string);
    }
  }

  if (search) {
    const searchStr = search as string;
    whereClause.OR = [
      { jumper: { fullName: { contains: searchStr, mode: 'insensitive' } } },
      { ordo: { fullName: { contains: searchStr, mode: 'insensitive' } } },
      { system: { serialNumber: { contains: searchStr, mode: 'insensitive' } } },
      { profile: { name: { contains: searchStr, mode: 'insensitive' } } },
    ];
  }

  return await prisma.jumpRecord.findMany({
    where: whereClause,
    include: {
      jumper: { select: { fullName: true, email: true } },
      system: { select: { serialNumber: true } },
      profile: { select: { name: true, mode: true, exitAltitude: true, openingAltitude: true, speedAc: true, dayNight: true, o2Jump: true, loadJump: true } },
      ordo: { select: { fullName: true } },
    },
    orderBy: { jumpDate: 'desc' },
  });
};

export const exportPDF = async (req: CustomRequest, res: Response) => {
  try {
    const records = await fetchFilteredRecords(req.query);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=LJRMS_Jump_Records.pdf');
    generateRecordsPDF(records, res);
    await logger.audit(req.user?.id || null, 'REPORT_EXPORT_PDF', `Exported ${records.length} records to PDF.`, req.ip);
  } catch (error) {
    logger.error('Export PDF error', error);
    return res.status(500).json({ error: 'Failed to generate PDF report.' });
  }
};

export const exportExcel = async (req: CustomRequest, res: Response) => {
  try {
    const records = await fetchFilteredRecords(req.query);
    await generateRecordsExcel(records, res);
    await logger.audit(req.user?.id || null, 'REPORT_EXPORT_EXCEL', `Exported ${records.length} records to Excel.`, req.ip);
  } catch (error) {
    logger.error('Export Excel error', error);
    return res.status(500).json({ error: 'Failed to generate Excel report.' });
  }
};

export const exportCSV = async (req: CustomRequest, res: Response) => {
  try {
    const records = await fetchFilteredRecords(req.query);

    let csvContent = 'Record ID,Jump Date,Jumper Name,Jumper Email,System Serial,Profile,Mode,Exit Altitude (ft),Opening Altitude (ft),Day/Night,O2 Jump,Load Jump,Status,Supervisor\n';
    
    records.forEach(r => {
      const row = [
        `"${r.id}"`,
        `"${new Date(r.jumpDate).toISOString()}"`,
        `"${r.jumper?.fullName || 'N/A'}"`,
        `"${r.jumper?.email || 'N/A'}"`,
        `"${r.system?.serialNumber || 'N/A'}"`,
        `"${r.profile?.name || 'N/A'}"`,
        `"${r.profile?.mode || 'N/A'}"`,
        r.profile?.exitAltitude || 0,
        r.profile?.openingAltitude || 0,
        `"${r.profile?.dayNight || 'N/A'}"`,
        r.profile?.o2Jump ? 'Yes' : 'No',
        r.profile?.loadJump ? 'Yes' : 'No',
        `"${r.status}"`,
        `"${r.ordo?.fullName || 'N/A'}"`
      ].join(',');
      csvContent += row + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=LJRMS_Jump_Records.csv');
    
    await logger.audit(req.user?.id || null, 'REPORT_EXPORT_CSV', `Exported ${records.length} records to CSV.`, req.ip);
    
    return res.send(csvContent);
  } catch (error) {
    logger.error('Export CSV error', error);
    return res.status(500).json({ error: 'Failed to generate CSV report.' });
  }
};
