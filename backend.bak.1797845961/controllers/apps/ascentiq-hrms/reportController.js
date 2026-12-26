import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { fail } from '../../../utils/apiResponse.js';
import { SalarySlip as BaseSalarySlip } from '../../../models/apps/ascentiq-hrms/SalarySlip.js';
import { HrmsSetting as BaseHrmsSetting } from '../../../models/apps/ascentiq-hrms/HrmsSetting.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

const toCsv = (rows) => rows.map((r) => r.map((c) => {
  const s = c === null || c === undefined ? '' : String(c);
  return `"${s.replace(/"/g, '""')}"`;
}).join(',')).join('\n');

const fmtRupee = (paise) => ((Number(paise) || 0) / 100).toFixed(2);

// Fetch all slips for a month with employee populated
const fetchSlips = async (tenantId, month) => {
  const filter = { tenantId, isActive: true };
  if (month) filter.month = month;
  return SalarySlip.find(filter)
    .populate('employee', 'firstName lastName employeeId email panNumber aadharNumber pfNumber esiNumber uanNumber bankDetails')
    .lean();
};

// ════════════════════════════════════════════════════════════════════
//  Report handlers
// ════════════════════════════════════════════════════════════════════
const handlers = {
  // ── PF Challan (ECR text file) ─────────────────────────────────
  'pf-challan': async (slips, settings) => {
    // ECR format: UAN#Name#GrossWages#EPF Wages#EPS Wages#EDLI Wages#EPF Cont.#EPS Cont.#EPF EPS Diff#NCP Days#Refund
    const lines = [];
    slips.forEach((s) => {
      const emp = s.employee || {};
      const snap = s.employeeSnapshot || {};
      const e = s.earnings || {};
      const d = s.deductions || {};
      const gross = e.grossEarnings || 0;
      const basic = e.basic || 0;
      const epfEmp = d.pf || 0;
      const epfEr = Math.round(basic * 0.12);
      const eps = Math.round(basic * 0.0833);
      const diff = epfEr - eps;
      lines.push([
        emp.uanNumber || snap.pfNumber || '',
        emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : (snap.name || ''),
        fmtRupee(gross),
        fmtRupee(basic),
        fmtRupee(basic),
        fmtRupee(basic),
        fmtRupee(epfEr),
        fmtRupee(eps),
        fmtRupee(diff),
        '0',
        '0',
      ].join('#'));
    });
    return {
      body: lines.join('\n'),
      contentType: 'text/plain',
      filename: 'pf-ecr.txt',
    };
  },

  // ── ESI Return ─────────────────────────────────────────────────
  'esi-challan': async (slips) => {
    const rows = [
      ['IP Number', 'IP Name', 'No of Days', 'Total Wages', 'IP Contribution', 'Employer Contribution', 'Reason Code'],
    ];
    slips.forEach((s) => {
      const emp = s.employee || {};
      const snap = s.employeeSnapshot || {};
      const e = s.earnings || {};
      const d = s.deductions || {};
      rows.push([
        emp.esiNumber || '—',
        emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : (snap.name || ''),
        s.attendance?.workingDays || 26,
        fmtRupee(e.grossEarnings),
        fmtRupee(d.esi),
        fmtRupee(Math.round((e.grossEarnings || 0) * 0.0325)),
        '0',
      ]);
    });
    return { body: toCsv(rows), contentType: 'text/csv', filename: 'esi-return.csv' };
  },

  // ── Professional Tax ───────────────────────────────────────────
  'pt-challan': async (slips) => {
    const rows = [['Employee Name', 'Employee ID', 'PAN', 'Gross Salary', 'PT Amount']];
    slips.forEach((s) => {
      const emp = s.employee || {};
      const snap = s.employeeSnapshot || {};
      const e = s.earnings || {};
      const d = s.deductions || {};
      rows.push([
        emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : (snap.name || ''),
        emp.employeeId || snap.employeeId || '',
        emp.panNumber || snap.panNumber || '',
        fmtRupee(e.grossEarnings),
        fmtRupee(d.professionalTax),
      ]);
    });
    return { body: toCsv(rows), contentType: 'text/csv', filename: 'pt-challan.csv' };
  },

  // ── TDS / 24Q ──────────────────────────────────────────────────
  'tds-report': async (slips) => {
    const rows = [['Employee Name', 'Employee ID', 'PAN', 'Gross', 'Deductions', 'Net Pay', 'TDS Deducted']];
    slips.forEach((s) => {
      const emp = s.employee || {};
      const snap = s.employeeSnapshot || {};
      const e = s.earnings || {};
      const d = s.deductions || {};
      rows.push([
        emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : (snap.name || ''),
        emp.employeeId || snap.employeeId || '',
        emp.panNumber || snap.panNumber || '',
        fmtRupee(e.grossEarnings),
        fmtRupee(d.totalDeductions),
        fmtRupee(s.netPay),
        fmtRupee(d.incomeTax),
      ]);
    });
    return { body: toCsv(rows), contentType: 'text/csv', filename: 'tds-24q.csv' };
  },

  // ── Form 16 Summary ────────────────────────────────────────────
  'form-16': async (slips) => {
    const rows = [
      ['Form 16 — Part B Summary'],
      ['Name', 'PAN', 'Employee ID', 'Financial Year', 'Gross Salary', 'Total Deductions', 'Net Taxable', 'TDS Deducted', 'Net Pay'],
    ];
    slips.forEach((s) => {
      const emp = s.employee || {};
      const snap = s.employeeSnapshot || {};
      const e = s.earnings || {};
      const d = s.deductions || {};
      rows.push([
        emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : (snap.name || ''),
        emp.panNumber || snap.panNumber || '',
        emp.employeeId || snap.employeeId || '',
        (s.month || '').slice(0, 4) + '-' + String(Number((s.month || '').slice(0, 4)) + 1).slice(2),
        fmtRupee(e.grossEarnings),
        fmtRupee(d.totalDeductions),
        fmtRupee((e.grossEarnings || 0) - (d.totalDeductions || 0)),
        fmtRupee(d.incomeTax),
        fmtRupee(s.netPay),
      ]);
    });
    return { body: toCsv(rows), contentType: 'text/csv', filename: 'form16-summary.csv' };
  },

  // ── Bank Advice CSV (NEFT file) ────────────────────────────────
  'bank-advice': async (slips) => {
    const rows = [
      ['Slip Number', 'Employee Name', 'Employee ID', 'Bank Name', 'Account Number', 'IFSC', 'Amount (INR)', 'Narration'],
    ];
    slips.forEach((s) => {
      const emp = s.employee || {};
      const snap = s.employeeSnapshot || {};
      const bank = emp.bankDetails || snap.bankDetails || {};
      rows.push([
        s.slipNumber || '',
        emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : (snap.name || ''),
        emp.employeeId || snap.employeeId || '',
        bank.bankName || '',
        bank.accountNumber || '',
        bank.ifsc || '',
        fmtRupee(s.netPay),
        `SALARY ${s.monthLabel || s.month}`.slice(0, 30),
      ]);
    });
    return { body: toCsv(rows), contentType: 'text/csv', filename: 'bank-advice.csv' };
  },

  // ── Salary Register ────────────────────────────────────────────
  'salary-register': async (slips) => {
    const rows = [
      ['Slip #', 'Employee Name', 'Employee ID', 'Department', 'Designation', 'Basic', 'HRA', 'Conveyance', 'Special', 'Other', 'Gross', 'PF', 'ESI', 'PT', 'Income Tax', 'Other Ded.', 'Total Deductions', 'Net Pay', 'Status', 'Transaction ID'],
    ];
    slips.forEach((s) => {
      const emp = s.employee || {};
      const snap = s.employeeSnapshot || {};
      const e = s.earnings || {};
      const d = s.deductions || {};
      rows.push([
        s.slipNumber || '',
        emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : (snap.name || ''),
        emp.employeeId || snap.employeeId || '',
        snap.department || '',
        snap.designation || emp.designation || '',
        fmtRupee(e.basic),
        fmtRupee(e.hra),
        fmtRupee(e.conveyance),
        fmtRupee(e.specialAllowance),
        fmtRupee((e.otherAllowances || 0) + (e.bonus || 0) + (e.incentive || 0) + (e.medicalAllowance || 0)),
        fmtRupee(e.grossEarnings),
        fmtRupee(d.pf),
        fmtRupee(d.esi),
        fmtRupee(d.professionalTax),
        fmtRupee(d.incomeTax),
        fmtRupee((d.loanDeduction || 0) + (d.advanceDeduction || 0) + (d.otherDeductions || 0)),
        fmtRupee(d.totalDeductions),
        fmtRupee(s.netPay),
        s.paymentStatus || 'pending',
        s.transactionId || s.payoutId || '',
      ]);
    });
    return { body: toCsv(rows), contentType: 'text/csv', filename: 'salary-register.csv' };
  },
};

// ════════════════════════════════════════════════════════════════════
//  Main handler
// ════════════════════════════════════════════════════════════════════
export const getReport = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { reportId } = req.params;
  const handler = handlers[reportId];
  if (!handler) return fail(res, `Unknown report: ${reportId}`, 404);

  const month = req.query.month || null;
  const slips = await fetchSlips(tenantId, month);
  const settings = await HrmsSetting.getForTenant(tenantId);

  if (slips.length === 0) {
    return fail(res, `No salary slips found for ${month || 'any month'}`, 404);
  }

  const result = await handler(slips, settings);

  res.setHeader('Content-Type', result.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${reportId}-${month || 'all'}-${result.filename}"`);
  return res.send(result.body);
});
