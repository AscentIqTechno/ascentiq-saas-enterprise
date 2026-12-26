import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail, paginated } from '../../../utils/apiResponse.js';
import { getPagination } from '../../../utils/pagination.js';
import { Payroll as BasePayroll } from '../../../models/apps/ascentiq-hrms/Payroll.js';
import { SalarySlip as BaseSalarySlip } from '../../../models/apps/ascentiq-hrms/SalarySlip.js';
import { Employee as BaseEmployee } from '../../../models/apps/ascentiq-hrms/Employee.js';
import { Attendance as BaseAttendance } from '../../../models/apps/ascentiq-hrms/Attendance.js';
import { HrmsSetting as BaseHrmsSetting } from '../../../models/apps/ascentiq-hrms/HrmsSetting.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;
const DAY_MS = 24 * 60 * 60 * 1000;

const monthLabel = (month) => {
  const [y, m] = month.split('-');
  const date = new Date(parseInt(y), parseInt(m) - 1, 1);
  return date.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
};

const numberToWords = (num) => {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const inWords = (n) => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + inWords(n % 100) : '');
    if (n < 100000) return inWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + inWords(n % 1000) : '');
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + inWords(n % 100000) : '');
    return inWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + inWords(n % 10000000) : '');
  };
  const rupees = Math.floor(num);
  return inWords(rupees) + ' Rupees Only';
};

export const listPayrolls = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Payroll = await resolveModel(tenantId, 'Payroll', BasePayroll);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);

  const [items, total] = await Promise.all([
    Payroll.find({ tenantId, isActive: true })
      .sort({ month: -1 })
      .skip(skip)
      .limit(limit)
      .populate('processedBy', 'name')
      .populate('approvedBy', 'name')
      .lean(),
    Payroll.countDocuments({ tenantId, isActive: true }),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const getPayroll = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Payroll = await resolveModel(tenantId, 'Payroll', BasePayroll);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const payroll = await Payroll.findOne({ _id: req.params.id, tenantId });
  if (!payroll) return fail(res, 'Payroll not found', 404);

  const slips = await SalarySlip.find({ tenantId, payroll: payroll._id, isActive: true })
    .populate('employee', 'firstName lastName employeeId')
    .lean();

  return ok(res, { payroll, slips });
});

export const createPayroll = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Payroll = await resolveModel(tenantId, 'Payroll', BasePayroll);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { month } = req.body;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return fail(res, 'Invalid month format (YYYY-MM)', 400);

  const existing = await Payroll.findOne({ tenantId, month, isActive: true });
  if (existing) return fail(res, 'Payroll for this month already exists', 409);

  const payroll = await Payroll.create({
    tenantId,
    month,
    monthLabel: monthLabel(month),
    status: 'draft',
    createdBy: req.hrmsUser._id,
  });

  return created(res, { payroll }, 'Payroll draft created');
});

export const processPayroll = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Payroll = await resolveModel(tenantId, 'Payroll', BasePayroll);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const payroll = await Payroll.findOne({ _id: req.params.id, tenantId });
  if (!payroll) return fail(res, 'Payroll not found', 404);
  if (payroll.status !== 'draft') return fail(res, 'Only draft payrolls can be processed', 400);

  const settings = await HrmsSetting.getForTenant(tenantId);
  const workingDays = settings.workingDaysPerMonth || 26;

  const [year, mon] = payroll.month.split('-');
  const startDate = new Date(parseInt(year), parseInt(mon) - 1, 1);
  const endDate = new Date(parseInt(year), parseInt(mon), 0, 23, 59, 59);

  const employees = await Employee.find({
    tenantId,
    isActive: true,
    status: { $in: ['active', 'on_leave'] },
  }).populate('department', 'name');

  let totalGross = 0, totalDeductions = 0, totalNet = 0;
  const slips = [];

  for (const emp of employees) {
    // Get attendance for the month
    const att = await Attendance.aggregate([
      { $match: {
          tenantId: emp.tenantId,
          employee: emp._id,
          date: { $gte: startDate, $lte: endDate },
          isActive: true,
      } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const attMap = {};
    att.forEach((a) => { attMap[a._id] = a.count; });
    const presentDays = (attMap.present || 0) + (attMap.work_from_home || 0) + (attMap.half_day || 0) * 0.5;
    const absentDays = attMap.absent || 0;
    const leaveDays = attMap.leave || 0;
    const overtimeHours = 0; // can enhance later

    const sal = emp.salary || {};
    const basic = sal.basic || 0;
    const hra = sal.hra || 0;
    const conveyance = sal.conveyance || 0;
    const medicalAllowance = sal.medicalAllowance || 0;
    const specialAllowance = sal.specialAllowance || 0;
    const otherAllowances = sal.otherAllowances || 0;
    const bonus = sal.bonus || 0;
    const incentive = sal.incentive || 0;
    const grossEarnings = basic + hra + conveyance + medicalAllowance + specialAllowance + otherAllowances + bonus + incentive;

    const pf = sal.pf || 0;
    const esi = sal.esi || 0;
    const professionalTax = sal.professionalTax || 0;
    const incomeTax = sal.incomeTax || 0;
    const loanDeduction = sal.loanDeduction || 0;
    const advanceDeduction = sal.advanceDeduction || 0;
    const otherDeductions = sal.otherDeductions || 0;

    // Absent day deduction
    const perDay = grossEarnings / workingDays;
    const absentDeduction = Math.round(perDay * absentDays);

    const totalDed = pf + esi + professionalTax + incomeTax + loanDeduction + advanceDeduction + otherDeductions + absentDeduction;
    const netPay = grossEarnings - totalDed;

    const slipNum = `${settings.slipPrefix || 'SLIP'}-${payroll.month}-${String(slips.length + 1).padStart(3, '0')}`;

    const slip = await SalarySlip.create({
      tenantId,
      employee: emp._id,
      payroll: payroll._id,
      month: payroll.month,
      monthLabel: payroll.monthLabel,
      slipNumber: slipNum,
      employeeSnapshot: {
        employeeId: emp.employeeId,
        name: `${emp.firstName} ${emp.lastName || ''}`.trim(),
        email: emp.email,
        phone: emp.phone,
        designation: emp.designation,
        department: emp.department?.name || '',
        dateOfJoining: emp.dateOfJoining,
        panNumber: emp.panNumber,
        pfNumber: emp.pfNumber,
        bankDetails: emp.bankDetails,
      },
      attendance: {
        workingDays,
        presentDays,
        absentDays,
        leaveDays,
        halfDays: attMap.half_day || 0,
        holidays: attMap.holiday || 0,
        overtimeHours,
      },
      earnings: {
        basic, hra, conveyance, medicalAllowance, specialAllowance, otherAllowances,
        bonus, incentive, overtimePay: 0, grossEarnings,
      },
      deductions: {
        pf, esi, professionalTax, incomeTax, loanDeduction, advanceDeduction,
        absentDeduction, otherDeductions, totalDeductions: totalDed,
      },
      netPay,
      netPayInWords: numberToWords(Math.round(netPay / 100)),
      generatedBy: req.hrmsUser._id,
    });

    slips.push(slip);
    totalGross += grossEarnings;
    totalDeductions += totalDed;
    totalNet += netPay;
  }

  payroll.status = 'processing';
  payroll.employeeCount = employees.length;
  payroll.totalGross = totalGross;
  payroll.totalDeductions = totalDeductions;
  payroll.totalNet = totalNet;
  payroll.processedBy = req.hrmsUser._id;
  payroll.processedAt = new Date();
  await payroll.save();

  return ok(res, { payroll, slipCount: slips.length }, 'Payroll processed');
});

export const approvePayroll = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Payroll = await resolveModel(tenantId, 'Payroll', BasePayroll);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const payroll = await Payroll.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    {
      $set: {
        status: 'approved',
        approvedBy: req.hrmsUser._id,
        approvedAt: new Date(),
      },
    },
    { new: true }
  );
  if (!payroll) return fail(res, 'Payroll not found', 404);
  return ok(res, { payroll }, 'Payroll approved');
});

export const deletePayroll = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Payroll = await resolveModel(tenantId, 'Payroll', BasePayroll);
  const SalarySlip = await resolveModel(tenantId, 'SalarySlip', BaseSalarySlip);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  const payroll = await Payroll.findOne({ _id: req.params.id, tenantId });
  if (!payroll) return fail(res, 'Payroll not found', 404);
  if (payroll.status === 'paid') return fail(res, 'Cannot delete paid payroll', 400);

  await Payroll.updateOne({ _id: payroll._id }, { $set: { isActive: false } });
  await SalarySlip.updateMany({ payroll: payroll._id }, { $set: { isActive: false } });

  return ok(res, { id: payroll._id }, 'Payroll deleted');
});
