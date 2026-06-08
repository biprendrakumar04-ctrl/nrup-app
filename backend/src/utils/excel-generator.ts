import * as ExcelJS from 'exceljs';
import { Response } from 'express';

export async function generateRecordsExcel(records: any[], res: Response) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Jump Records Log');

  // Define Columns
  worksheet.columns = [
    { header: 'Record ID', key: 'id', width: 38 },
    { header: 'Jump Date', key: 'jumpDate', width: 22 },
    { header: 'Jumper Full Name', key: 'jumperName', width: 25 },
    { header: 'Jumper Email', key: 'jumperEmail', width: 25 },
    { header: 'System Serial', key: 'systemSerial', width: 15 },
    { header: 'Profile Name', key: 'profileName', width: 25 },
    { header: 'Deployment Mode', key: 'mode', width: 20 },
    { header: 'Exit Altitude (ft)', key: 'exitAlt', width: 18 },
    { header: 'Opening Altitude (ft)', key: 'openAlt', width: 20 },
    { header: 'Aircraft Speed (kts)', key: 'speed', width: 20 },
    { header: 'Day/Night', key: 'dayNight', width: 12 },
    { header: 'Oxygen (O2)', key: 'o2', width: 12 },
    { header: 'Load Jump', key: 'load', width: 12 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Supervisor (ORDO)', key: 'ordoName', width: 25 },
    { header: 'Notes', key: 'notes', width: 40 },
  ];

  // Styling header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1E293B' }, // Slate-800
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

  // Add Data Rows
  records.forEach(r => {
    worksheet.addRow({
      id: r.id,
      jumpDate: new Date(r.jumpDate).toLocaleString(),
      jumperName: r.jumper?.fullName || 'N/A',
      jumperEmail: r.jumper?.email || 'N/A',
      systemSerial: r.system?.serialNumber || 'N/A',
      profileName: r.profile?.name || 'N/A',
      mode: r.profile?.mode || 'N/A',
      exitAlt: r.profile?.exitAltitude || 0,
      openAlt: r.profile?.openingAltitude || 0,
      speed: r.profile?.speedAc || 0,
      dayNight: r.profile?.dayNight || 'N/A',
      o2: r.profile?.o2Jump ? 'Yes' : 'No',
      load: r.profile?.loadJump ? 'Yes' : 'No',
      status: r.status || 'N/A',
      ordoName: r.ordo?.fullName || 'N/A',
      notes: r.notes || '',
    });
  });

  // Set response headers for excel stream
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader(
    'Content-Disposition',
    'attachment; filename=' + 'LJRMS_Jump_Records.xlsx'
  );

  await workbook.xlsx.write(res);
  res.end();
}
