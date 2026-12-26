import PDFDocument from 'pdfkit';
import https from 'https';
import http from 'http';

const rupee = (paise) =>
  'Rs ' + ((Number(paise) || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fetchBuffer = (url) =>
  new Promise((resolve) => {
    if (!url) return resolve(null);
    const lib = url.startsWith('https') ? https : http;
    lib.get(url, (res) => {
      if (res.statusCode !== 200) return resolve(null);
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', () => resolve(null));
  });

const numberToWords = (num) => {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const w = (n) => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + w(n % 100) : '');
    if (n < 100000) return w(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + w(n % 1000) : '');
    if (n < 10000000) return w(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + w(n % 100000) : '');
    return w(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + w(n % 10000000) : '');
  };
  const rupees = Math.floor(num / 100);
  const paise = num % 100;
  let out = w(rupees) + ' Rupees';
  if (paise) out += ' and ' + w(paise) + ' Paise';
  return out + ' Only';
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const mask = (str, keep = 4) => {
  if (!str) return '-';
  const s = String(str);
  if (s.length <= keep) return s;
  return 'X'.repeat(Math.max(0, s.length - keep)) + s.slice(-keep);
};

export async function buildPayslipPdf(slip, settings) {
  const company = settings || {};
  const snap = slip.employeeSnapshot || {};
  const earnings = slip.earnings || {};
  const deductions = slip.deductions || {};
  const att = slip.attendance || {};
  const bank = snap.bankDetails || {};

  const doc = new PDFDocument({ size: 'A4', margin: 40, autoFirstPage: true, bufferPages: false });
  const pageWidth = doc.page.width - 80;
  const leftX = 40;
  const rightEdge = 40 + pageWidth;

  // ════════════════════════════════════════════════════════════════
  //  HEADER — logo + company info
  // ════════════════════════════════════════════════════════════════
  const logoBuffer = company.companyLogo ? await fetchBuffer(company.companyLogo) : null;
  let logoHeight = 0;
  if (logoBuffer) {
    try { doc.image(logoBuffer, leftX, 40, { fit: [80, 70] }); logoHeight = 70; } catch (e) {}
  }

  const headerX = logoBuffer ? leftX + 95 : leftX;
  const textWidth = pageWidth - (headerX - leftX);

  // Company name — fixed position
  doc.font('Helvetica-Bold').fontSize(20).fillColor('#0f172a')
    .text(company.companyName || 'Company Name', headerX, 42, { width: textWidth });

  // Meta block — start at Y=72, each line advances by FIXED 12 units
  doc.font('Helvetica').fontSize(8).fillColor('#64748b');

  let cursorY = 72;

  if (company.companyAddress && String(company.companyAddress).trim()) {
    doc.text(String(company.companyAddress).trim(), headerX, cursorY, { width: textWidth });
    cursorY += 12;
  }

  const metaLine = [
    company.companyGstin ? 'GSTIN: ' + company.companyGstin : null,
    company.companyPan   ? 'PAN: ' + company.companyPan   : null,
    company.companyRegNo ? 'CIN: ' + company.companyRegNo : null,
  ].filter(Boolean).join('   |   ');

  if (metaLine) {
    doc.text(metaLine, headerX, cursorY, { width: textWidth });
    cursorY += 12;
  }

  const contactLine = [
    company.companyPhone   || null,
    company.companyEmail   || null,
    company.companyWebsite || null,
  ].filter(Boolean).join('   |   ');

  if (contactLine) {
    doc.text(contactLine, headerX, cursorY, { width: textWidth });
    cursorY += 12;
  }

  const headerBottom = Math.max(40 + logoHeight, cursorY + 6);
  doc.moveTo(leftX, headerBottom).lineTo(rightEdge, headerBottom).strokeColor('#cbd5e1').lineWidth(1).stroke();


  const barY = headerBottom + 16;
  const barH = 32;
  doc.rect(leftX, barY, pageWidth, barH).fill('#0f172a');

  doc.fillColor('#ffffff').fontSize(13).font('Helvetica-Bold')
    .text('PAYSLIP', leftX + 12, barY + 9);

  doc.fontSize(9).font('Helvetica')
    .text('For the month of ' + (slip.monthLabel || slip.month || ''), leftX, barY + 10, { width: pageWidth, align: 'center' });

  doc.fontSize(8).font('Helvetica-Bold')
    .text('Slip No: ' + (slip.slipNumber || '-'), leftX, barY + 11, { width: pageWidth - 12, align: 'right' });

  // ════════════════════════════════════════════════════════════════
  //  TWO INFO COLUMNS
  // ════════════════════════════════════════════════════════════════
  const infoY = barY + barH + 14;
  const colW = (pageWidth - 10) / 2;
  const col1X = leftX;
  const col2X = leftX + colW + 10;

  // Left card — Employee Details
  doc.rect(col1X, infoY, colW, 20).fill('#f1f5f9');
  doc.fillColor('#334155').fontSize(9).font('Helvetica-Bold')
    .text('EMPLOYEE DETAILS', col1X + 10, infoY + 6);

  let y1 = infoY + 30;
  const kvLeft = (label, value) => {
    doc.fillColor('#64748b').fontSize(8).font('Helvetica').text(label, col1X + 10, y1, { width: 80 });
    doc.fillColor('#0f172a').fontSize(9).font('Helvetica-Bold').text(value || '-', col1X + 95, y1, { width: colW - 105 });
    y1 += 14;
  };

  kvLeft('Name', snap.name || '-');
  kvLeft('Employee ID', snap.employeeId || '-');
  kvLeft('Designation', snap.designation || '-');
  kvLeft('Department', snap.department || '-');
  kvLeft('Date of Joining', fmtDate(snap.dateOfJoining));
  kvLeft('PAN', snap.panNumber || '-');
  kvLeft('UAN / PF No', snap.pfNumber || '-');
  kvLeft('Aadhar', mask(snap.aadharNumber || '', 4));
  kvLeft('Bank A/C', bank.accountNumber ? mask(bank.accountNumber, 4) + ' · ' + (bank.bankName || '') : '-');
  kvLeft('IFSC', bank.ifsc || '-');

  // Right card — Payment Details
  doc.rect(col2X, infoY, colW, 20).fill('#f1f5f9');
  doc.fillColor('#334155').fontSize(9).font('Helvetica-Bold')
    .text('PAYMENT DETAILS', col2X + 10, infoY + 6);

  let y2 = infoY + 30;
  const kvRight = (label, value) => {
    doc.fillColor('#64748b').fontSize(8).font('Helvetica').text(label, col2X + 10, y2, { width: 100 });
    doc.fillColor('#0f172a').fontSize(9).font('Helvetica-Bold').text(value || '-', col2X + 115, y2, { width: colW - 125 });
    y2 += 14;
  };

  kvRight('Pay Period', slip.monthLabel || slip.month || '-');
  kvRight('Payment Status', slip.paymentStatus === 'paid' ? 'PAID' : 'PENDING');
  kvRight('Payment Date', slip.paidAt ? fmtDate(slip.paidAt) : '-');
  kvRight('Mode', slip.payoutMode || (slip.paidVia ? slip.paidVia.toUpperCase() : '-'));
  kvRight('Transaction ID', slip.transactionId || slip.payoutId || '-');
  kvRight('Gross Salary', rupee(earnings.grossEarnings));
  kvRight('Total Deductions', rupee(deductions.totalDeductions));
  kvRight('Net Pay', rupee(slip.netPay));

  const infoBottom = Math.max(y1, y2);

  // ════════════════════════════════════════════════════════════════
  //  ATTENDANCE STRIP
  // ════════════════════════════════════════════════════════════════
  const attY = infoBottom + 10;
  doc.rect(leftX, attY, pageWidth, 26).fill('#f8fafc').strokeColor('#e2e8f0').lineWidth(0.5).stroke();
  doc.fillColor('#334155').fontSize(8).font('Helvetica-Bold')
    .text('ATTENDANCE', leftX + 10, attY + 4);
  doc.font('Helvetica').fontSize(8).fillColor('#334155');
  const attStr = `Working Days: ${att.workingDays || 0}     Present: ${att.presentDays || 0}     Absent: ${att.absentDays || 0}     Leave: ${att.leaveDays || 0}     Half Days: ${att.halfDays || 0}`;
  doc.text(attStr, leftX + 10, attY + 15);

  // ════════════════════════════════════════════════════════════════
  //  EARNINGS / DEDUCTIONS TABLE
  // ════════════════════════════════════════════════════════════════
  const tableY = attY + 38;

  // Headers
  doc.rect(col1X, tableY, colW, 24).fill('#e2e8f0');
  doc.fillColor('#0f172a').fontSize(10).font('Helvetica-Bold')
    .text('EARNINGS', col1X + 12, tableY + 7);

  doc.rect(col2X, tableY, colW, 24).fill('#e2e8f0');
  doc.fillColor('#0f172a').fontSize(10).font('Helvetica-Bold')
    .text('DEDUCTIONS', col2X + 12, tableY + 7);

  const eRows = [
    ['Basic Salary', earnings.basic],
    ['House Rent Allowance', earnings.hra],
    ['Conveyance Allowance', earnings.conveyance],
    ['Medical Allowance', earnings.medicalAllowance],
    ['Special Allowance', earnings.specialAllowance],
    ['Other Allowances', earnings.otherAllowances],
    ['Bonus', earnings.bonus],
    ['Incentive', earnings.incentive],
    ['Overtime Pay', earnings.overtimePay],
  ].filter(([, v]) => v);

  const dRows = [
    ['Provident Fund (PF)', deductions.pf],
    ['Employee State Insurance', deductions.esi],
    ['Professional Tax', deductions.professionalTax],
    ['Income Tax (TDS)', deductions.incomeTax],
    ['Absent Deduction', deductions.absentDeduction],
    ['Loan Deduction', deductions.loanDeduction],
    ['Advance Deduction', deductions.advanceDeduction],
    ['Other Deductions', deductions.otherDeductions],
  ].filter(([, v]) => v);

  const rowH = 15;
  const maxRows = Math.max(eRows.length, dRows.length, 6);
  let rowY = tableY + 32;

  const drawRow = (x, label, amt) => {
    doc.fillColor('#334155').fontSize(9).font('Helvetica').text(label, x + 12, rowY, { width: colW - 100, ellipsis: true });
    doc.fillColor('#0f172a').font('Helvetica-Bold').text(rupee(amt), x, rowY, { width: colW - 12, align: 'right' });
  };

  for (let i = 0; i < maxRows; i++) {
    if (eRows[i]) drawRow(col1X, eRows[i][0], eRows[i][1]);
    if (dRows[i]) drawRow(col2X, dRows[i][0], dRows[i][1]);
    rowY += rowH;
  }

  // Totals row
  rowY += 4;
  doc.moveTo(col1X, rowY).lineTo(col1X + colW, rowY).strokeColor('#94a3b8').lineWidth(1).stroke();
  doc.moveTo(col2X, rowY).lineTo(col2X + colW, rowY).stroke();
  rowY += 8;

  doc.fillColor('#0f172a').fontSize(10).font('Helvetica-Bold')
    .text('GROSS EARNINGS', col1X + 12, rowY);
  doc.text(rupee(earnings.grossEarnings), col1X, rowY, { width: colW - 12, align: 'right' });

  doc.text('TOTAL DEDUCTIONS', col2X + 12, rowY);
  doc.text(rupee(deductions.totalDeductions), col2X, rowY, { width: colW - 12, align: 'right' });

  rowY += 14;
  doc.moveTo(col1X, rowY).lineTo(col1X + colW, rowY).strokeColor('#1e293b').lineWidth(1.5).stroke();
  doc.moveTo(col2X, rowY).lineTo(col2X + colW, rowY).stroke();
  rowY += 12;

  // ════════════════════════════════════════════════════════════════
  //  NET PAY BANNER
  // ════════════════════════════════════════════════════════════════
  const bannerH = 56;
  doc.rect(leftX, rowY, pageWidth, bannerH).fill('#f1f5f9');
  doc.rect(leftX, rowY, 4, bannerH).fill('#0f172a');

  doc.fillColor('#0f172a').fontSize(10).font('Helvetica-Bold')
    .text('NET PAY', leftX + 14, rowY + 12);

  doc.fontSize(20).fillColor('#0f172a').font('Helvetica-Bold')
    .text(rupee(slip.netPay), leftX, rowY + 8, { width: pageWidth - 20, align: 'right' });

  doc.fontSize(8).font('Helvetica').fillColor('#334155')
    .text('In words: ' + (slip.netPayInWords || numberToWords(slip.netPay || 0)),
      leftX + 14, rowY + 34, { width: pageWidth - 30 });

  rowY += bannerH + 14;

  // ════════════════════════════════════════════════════════════════
  //  PAYMENT STATUS NOTE
  // ════════════════════════════════════════════════════════════════
  doc.fontSize(8).fillColor('#64748b').font('Helvetica');
  if (slip.paymentStatus === 'paid' && slip.paidAt) {
    doc.text('Payment processed on ' + fmtDate(slip.paidAt) +
      (slip.payoutMode ? ' via ' + slip.payoutMode : '') +
      (slip.transactionId ? ' · Transaction ID: ' + slip.transactionId : ''),
      leftX, rowY, { width: pageWidth });
  } else {
    doc.text('Payment: Awaiting processing', leftX, rowY);
  }

  // ════════════════════════════════════════════════════════════════
  //  FOOTER
  // ════════════════════════════════════════════════════════════════
  const footerY = doc.page.height - 70;
  doc.moveTo(leftX, footerY).lineTo(rightEdge, footerY).strokeColor('#cbd5e1').lineWidth(0.5).stroke();

  doc.fontSize(7).fillColor('#94a3b8').font('Helvetica');
  const footerNote = company.slipFooterNote || 'This is a computer-generated payslip and does not require a signature.';
  doc.text(footerNote, leftX, footerY + 6, { width: pageWidth, align: 'center' });

  const genDate = slip.generatedAt ? fmtDate(slip.generatedAt) : fmtDate(new Date());
  doc.text('Generated on ' + genDate + '   ·   ' + (company.companyName || ''), leftX, footerY + 16, { width: pageWidth, align: 'center' });

  return doc;
}

export function pdfToBuffer(doc) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });
}
