import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail, paginated } from '../../../utils/apiResponse.js';
import { getPagination, getSort } from '../../../utils/pagination.js';
import { SalarySlip as BaseSalarySlip } from '../../../models/apps/ascentiq-hrms/SalarySlip.js';
import { Employee as BaseEmployee } from '../../../models/apps/ascentiq-hrms/Employee.js';
import { createPayout } from '../../../services/payments/razorpayxService.js';
import { HrmsSetting as BaseHrmsSetting } from '../../../models/apps/ascentiq-hrms/HrmsSetting.js';
import { generateAndStorePayslip } from '../../../services/payslip/payslipGenerator.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

export const listSlips = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);
  const sort = getSort(req.query.sort, { createdAt: -1 });

  const filter = { tenantId, isActive: true };
  if (req.query.employee) filter.employee = req.query.employee;
  if (req.query.month) filter.month = req.query.month;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const [items, total] = await Promise.all([
    SalarySlip.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('slipNumber month monthLabel employeeSnapshot.name netPay paymentStatus createdAt')
      .lean(),
    SalarySlip.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const getSlip = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const slip = await SalarySlip.findOne({ _id: req.params.id, tenantId })
    .populate('employee', 'firstName lastName employeeId email');
  if (!slip) return fail(res, 'Salary slip not found', 404);
  return ok(res, { slip });
});

export const markPaid = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const slip = await SalarySlip.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    {
      $set: {
        paymentStatus: 'paid',
        paidAt: new Date(),
        paidVia: req.body.paidVia || 'bank_transfer',
        transactionId: req.body.transactionId || '',
      },
    },
    { new: true }
  );
  if (!slip) return fail(res, 'Salary slip not found', 404);
  return ok(res, { slip }, 'Marked as paid');
});

export const deleteSlip = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const slip = await SalarySlip.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    { $set: { isActive: false } },
    { new: true }
  );
  if (!slip) return fail(res, 'Salary slip not found', 404);
  return ok(res, { id: slip._id }, 'Salary slip deleted');
});

// ════════════════════════════════════════════════════════════════════
//  ESS — my salary slips
// ════════════════════════════════════════════════════════════════════
export const getMySlips = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const employeeId = req.hrmsUser?.employeeId;

  if (!employeeId) {
    return ok(res, { data: [], pagination: { page: 1, limit: 0, total: 0 } }, 'No linked employee');
  }

  const { page, limit, skip } = getPagination(req.query);
  const filter = { tenantId, employee: employeeId, isActive: true };
  if (req.query.month) filter.month = req.query.month;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const [items, total] = await Promise.all([
    SalarySlip.find(filter)
      .sort({ month: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    SalarySlip.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

// ════════════════════════════════════════════════════════════════════
//  Pay via RazorpayX
// ════════════════════════════════════════════════════════════════════
export const payViaRazorpayX = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const slip = await SalarySlip.findOne({ _id: req.params.id, tenantId, isActive: true });
  if (!slip) return fail(res, 'Salary slip not found', 404);
  if (slip.paymentStatus === 'paid') return fail(res, 'Slip is already marked paid', 400);
  if (!slip.netPay || slip.netPay <= 0) return fail(res, 'Net pay must be greater than zero', 400);

  const employee = await Employee.findById(slip.employee);
  if (!employee) return fail(res, 'Linked employee not found', 404);

  const bank = employee.bankDetails || {};
  if (!bank.accountNumber || !bank.ifsc) {
    return fail(res, 'Employee bank details (account number + IFSC) are missing. Add them on the employee profile.', 400);
  }

  // Mark as initiated before the network call, so if something crashes we know
  slip.payoutStatus = 'initiated';
  slip.payoutInitiatedAt = new Date();
  slip.payoutMode = (req.body?.mode || 'IMPS').toUpperCase();
  slip.payoutError = '';
  await slip.save();

  try {
    const result = await createPayout(tenantId, {
      name: bank.accountHolder || `${employee.firstName} ${employee.lastName || ''}`.trim(),
      accountNumber: bank.accountNumber,
      ifsc: bank.ifsc,
      amountPaise: slip.netPay,
      reference: slip.slipNumber,
      narration: `Salary ${slip.monthLabel || slip.month}`,
      mode: slip.payoutMode,
    });

    slip.paymentStatus = 'paid';
    slip.paidAt = new Date();
    slip.paidVia = 'razorpayx';
    slip.transactionId = result.payoutId || '';
    slip.payoutId = result.payoutId || '';
    slip.payoutStatus = result.status === 'processed' || result.status === 'paid' ? 'paid' : 'processing';
    slip.payoutCompletedAt = new Date();
    slip.payoutError = '';
    await slip.save();

    return ok(res, { slip }, `Payout initiated (${result.mode} mode)`);
  } catch (err) {
    slip.payoutStatus = 'failed';
    slip.payoutError = String(err.message || err).slice(0, 500);
    await slip.save();
    return fail(res, slip.payoutError, 502);
  }
});

// ════════════════════════════════════════════════════════════════════
//  Bulk pay (RazorpayX)
// ════════════════════════════════════════════════════════════════════
export const paySlipsBulk = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { ids } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) {
    return fail(res, 'ids array is required', 400);
  }
  if (ids.length > 200) {
    return fail(res, 'Cannot pay more than 200 slips at once', 400);
  }

  const results = [];
  let paidCount = 0;
  let failedCount = 0;
  let skippedCount = 0;

  for (const id of ids) {
    try {
      const slip = await SalarySlip.findOne({ _id: id, tenantId, isActive: true });
      if (!slip) {
        results.push({ id, status: 'failed', error: 'Slip not found' });
        failedCount++;
        continue;
      }
      if (slip.paymentStatus === 'paid') {
        results.push({ id, slipNumber: slip.slipNumber, status: 'skipped', error: 'Already paid' });
        skippedCount++;
        continue;
      }
      if (!slip.netPay || slip.netPay <= 0) {
        results.push({ id, slipNumber: slip.slipNumber, status: 'failed', error: 'Invalid amount' });
        failedCount++;
        continue;
      }

      const employee = await Employee.findById(slip.employee);
      if (!employee) {
        results.push({ id, slipNumber: slip.slipNumber, status: 'failed', error: 'Employee not found' });
        failedCount++;
        continue;
      }

      const bank = employee.bankDetails || {};
      if (!bank.accountNumber || !bank.ifsc) {
        results.push({ id, slipNumber: slip.slipNumber, status: 'failed', error: 'Bank details missing' });
        failedCount++;
        continue;
      }

      slip.payoutStatus = 'initiated';
      slip.payoutInitiatedAt = new Date();
      slip.payoutMode = 'IMPS';
      slip.payoutError = '';
      await slip.save();

      const result = await createPayout(tenantId, {
        name: bank.accountHolder || `${employee.firstName} ${employee.lastName || ''}`.trim(),
        accountNumber: bank.accountNumber,
        ifsc: bank.ifsc,
        amountPaise: slip.netPay,
        reference: slip.slipNumber,
        narration: `Salary ${slip.monthLabel || slip.month}`,
        mode: 'IMPS',
      });

      slip.paymentStatus = 'paid';
      slip.paidAt = new Date();
      slip.paidVia = 'razorpayx';
      slip.transactionId = result.payoutId || '';
      slip.payoutId = result.payoutId || '';
      slip.payoutStatus = 'paid';
      slip.payoutCompletedAt = new Date();
      await slip.save();

      results.push({ id, slipNumber: slip.slipNumber, status: 'paid', payoutId: result.payoutId });
      paidCount++;
    } catch (err) {
      failedCount++;
      results.push({ id, status: 'failed', error: String(err.message || err).slice(0, 300) });
    }
  }

  return ok(res, {
    total: ids.length,
    paid: paidCount,
    failed: failedCount,
    skipped: skippedCount,
    results,
  }, `Paid ${paidCount}, failed ${failedCount}${skippedCount ? ', skipped ' + skippedCount : ''}`);
});


// ════════════════════════════════════════════════════════════════════
//  Payslip PDF
// ════════════════════════════════════════════════════════════════════

export const generatePayslipPdf = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const slip = await SalarySlip.findOne({ _id: req.params.id, tenantId, isActive: true });
  if (!slip) return fail(res, 'Salary slip not found', 404);

  // Regenerate if missing or forced via ?fresh=1
  if (!slip.pdfUrl || req.query.fresh === '1') {
    const settings = await HrmsSetting.getForTenant(tenantId);
    try {
      const { url } = await generateAndStorePayslip(slip, settings);
      slip.pdfUrl = url;
      slip.generatedAt = new Date();
      await slip.save();
    } catch (err) {
      return fail(res, 'PDF generation failed: ' + (err.message || err), 500);
    }
  }

  // Redirect the browser to the Cloudinary URL
  return res.redirect(slip.pdfUrl);
});

// ════════════════════════════════════════════════════════════════════
//  Payout history — audit trail for accountants
// ════════════════════════════════════════════════════════════════════
export const listPayouts = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);

  // Show every active slip for the tenant (default = current-month UI filter)
  const filter = { tenantId, isActive: true };

  if (req.query.month) filter.month = req.query.month;
  if (req.query.payoutStatus) filter.payoutStatus = req.query.payoutStatus;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.employee) filter.employee = req.query.employee;

  const [items, total] = await Promise.all([
    SalarySlip.find(filter)
      .sort({ payoutCompletedAt: -1, paidAt: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('employee', 'firstName lastName employeeId email bankDetails')
      .lean(),
    SalarySlip.countDocuments(filter),
  ]);

  // Summary totals for the accountant dashboard
  const all = await SalarySlip.find(filter).select('netPay paymentStatus payoutStatus').lean();
  const summary = {
    total: all.length,
    paid: all.filter((s) => s.paymentStatus === 'paid').length,
    failed: all.filter((s) => s.payoutStatus === 'failed').length,
    pending: all.filter((s) => s.paymentStatus !== 'paid' && s.payoutStatus !== 'failed').length,
    totalPaise: all.filter((s) => s.paymentStatus === 'paid').reduce((a, s) => a + (s.netPay || 0), 0),
  };

  return ok(res, {
    data: items,
    pagination: { page, limit, total },
    summary,
  });
});


// ════════════════════════════════════════════════════════════════════
//  Retry a failed payout
// ════════════════════════════════════════════════════════════════════
export const retryPayout = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const slip = await SalarySlip.findOne({ _id: req.params.id, tenantId, isActive: true });
  if (!slip) return fail(res, 'Salary slip not found', 404);
  if (slip.payoutStatus !== 'failed' && slip.payoutStatus !== 'reversed') {
    return fail(res, 'Only failed or reversed payouts can be retried', 400);
  }
  if (slip.paymentStatus === 'paid') {
    return fail(res, 'Slip is already paid', 400);
  }

  const employee = await Employee.findById(slip.employee);
  if (!employee) return fail(res, 'Employee not found', 404);

  const bank = employee.bankDetails || {};
  if (!bank.accountNumber || !bank.ifsc) {
    return fail(res, 'Employee bank details missing', 400);
  }

  slip.payoutStatus = 'initiated';
  slip.payoutInitiatedAt = new Date();
  slip.payoutError = '';
  await slip.save();

  try {
    const result = await createPayout(tenantId, {
      name: bank.accountHolder || `${employee.firstName} ${employee.lastName || ''}`.trim(),
      accountNumber: bank.accountNumber,
      ifsc: bank.ifsc,
      amountPaise: slip.netPay,
      reference: slip.slipNumber + '-retry-' + Date.now(),
      narration: `Salary ${slip.monthLabel || slip.month}`,
      mode: 'IMPS',
    });

    slip.paymentStatus = 'paid';
    slip.paidAt = new Date();
    slip.paidVia = 'razorpayx';
    slip.transactionId = result.payoutId || '';
    slip.payoutId = result.payoutId || '';
    slip.payoutStatus = 'paid';
    slip.payoutCompletedAt = new Date();
    await slip.save();

    return ok(res, { slip }, 'Retry succeeded');
  } catch (err) {
    slip.payoutStatus = 'failed';
    slip.payoutError = String(err.message || err).slice(0, 500);
    await slip.save();
    return fail(res, slip.payoutError, 502);
  }
});
