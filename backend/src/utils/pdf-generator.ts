import PDFDocument from 'pdfkit';
import { Response } from 'express';

export function generateRecordsPDF(records: any[], res: Response) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Stream PDF directly to Express response
  doc.pipe(res);

  // 1. Draw Title Header
  doc.fillColor('#1e293b')
     .fontSize(22)
     .text('LJRMS - JUMP OPERATIONS REPORT', { align: 'center' })
     .moveDown(0.2);

  doc.fontSize(10)
     .fillColor('#64748b')
     .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' })
     .text(`Total Records: ${records.length}`, { align: 'center' })
     .moveDown(1.5);

  // Draw a horizontal divider line
  doc.strokeColor('#e2e8f0')
     .lineWidth(1)
     .moveTo(50, doc.y)
     .lineTo(545, doc.y)
     .stroke()
     .moveDown(1.5);

  // 2. Table Headers
  const tableTop = doc.y;
  doc.fontSize(10).fillColor('#475569');
  
  doc.text('Date', 50, tableTop, { width: 90 });
  doc.text('Jumper', 140, tableTop, { width: 110 });
  doc.text('System', 250, tableTop, { width: 60 });
  doc.text('Profile Mode', 310, tableTop, { width: 110 });
  doc.text('Exit Alt', 420, tableTop, { width: 60 });
  doc.text('Status', 480, tableTop, { width: 65 });

  // Header Divider
  doc.strokeColor('#cbd5e1')
     .lineWidth(1.5)
     .moveTo(50, tableTop + 15)
     .lineTo(545, tableTop + 15)
     .stroke();

  let currentY = tableTop + 25;

  // 3. Table Rows
  records.forEach((record, index) => {
    // Page breaking check
    if (currentY > 750) {
      doc.addPage();
      currentY = 50; // reset to top of page
      // Re-draw headers on new page
      doc.fontSize(10).fillColor('#475569');
      doc.text('Date', 50, currentY, { width: 90 });
      doc.text('Jumper', 140, currentY, { width: 110 });
      doc.text('System', 250, currentY, { width: 60 });
      doc.text('Profile Mode', 310, currentY, { width: 110 });
      doc.text('Exit Alt', 420, currentY, { width: 60 });
      doc.text('Status', 480, currentY, { width: 65 });

      doc.strokeColor('#cbd5e1')
         .lineWidth(1.5)
         .moveTo(50, currentY + 15)
         .lineTo(545, currentY + 15)
         .stroke();
      currentY += 25;
    }

    // Row alternating background
    if (index % 2 === 0) {
      doc.fillColor('#f8fafc')
         .rect(50, currentY - 5, 495, 20)
         .fill();
    }

    doc.fontSize(9).fillColor('#334155');
    
    const dateStr = new Date(record.jumpDate).toLocaleDateString();
    const jumperName = record.jumper?.fullName || 'N/A';
    const systemSerial = record.system?.serialNumber || 'N/A';
    const profileMode = record.profile?.mode || 'N/A';
    const exitAlt = `${record.profile?.exitAltitude || 0} ft`;
    const status = record.status || 'N/A';

    // Status coloring
    let statusColor = '#0284c7'; // blue
    if (status === 'SUCCESS') statusColor = '#16a34a'; // green
    if (status === 'INCIDENT') statusColor = '#dc2626'; // red
    if (status === 'ABORTED') statusColor = '#d97706'; // amber

    doc.text(dateStr, 50, currentY, { width: 90 });
    doc.text(jumperName, 140, currentY, { width: 110, lineBreak: false });
    doc.text(systemSerial, 250, currentY, { width: 60 });
    doc.text(profileMode, 310, currentY, { width: 110 });
    doc.text(exitAlt, 420, currentY, { width: 60 });
    
    doc.fillColor(statusColor).text(status, 480, currentY, { width: 65 });
    
    currentY += 20;
  });

  // Footer page numbering
  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);
    doc.fontSize(8).fillColor('#94a3b8');
    doc.text(`Page ${i + 1} of ${pages.count}`, 50, 780, { align: 'center' });
  }

  doc.end();
}
