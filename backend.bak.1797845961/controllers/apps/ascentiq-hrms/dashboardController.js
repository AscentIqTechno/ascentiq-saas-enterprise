import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { Employee as BaseEmployee } from '../../../models/apps/ascentiq-hrms/Employee.js';
import { Department as BaseDepartment } from '../../../models/apps/ascentiq-hrms/Department.js';
import { Attendance as BaseAttendance } from '../../../models/apps/ascentiq-hrms/Attendance.js';
import { LeaveRequest as BaseLeaveRequest } from '../../../models/apps/ascentiq-hrms/LeaveRequest.js';
import { Payroll as BasePayroll } from '../../../models/apps/ascentiq-hrms/Payroll.js';
import { RegularisationRequest as BaseRegularisationRequest } from '../../../models/apps/ascentiq-hrms/RegularisationRequest.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;
const toDateKey = (d) => {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
};

export const getDashboardStats = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  const Payroll = await resolveModel(tenantId, 'Payroll', BasePayroll);
  const RegularisationRequest = await resolveModel(tenantId, 'RegularisationRequest', BaseRegularisationRequest);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const today = new Date();
  const todayKey = toDateKey(today);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalEmployees,
    activeEmployees,
    onLeave,
    totalDepartments,
    todayPresent,
    todayAbsent,
    pendingLeaves,
    latestPayroll,
  ] = await Promise.all([
    Employee.countDocuments({ tenantId, isActive: true }),
    Employee.countDocuments({ tenantId, isActive: true, status: 'active' }),
    Employee.countDocuments({ tenantId, isActive: true, status: 'on_leave' }),
    Department.countDocuments({ tenantId, isActive: true }),
    Attendance.countDocuments({ tenantId, dateKey: todayKey, status: 'present' }),
    Attendance.countDocuments({ tenantId, dateKey: todayKey, status: 'absent' }),
    LeaveRequest.countDocuments({ tenantId, status: 'pending', isActive: true }),
    Payroll.findOne({ tenantId, isActive: true }).sort({ month: -1 }).lean(),
  ]);

  // Recent hires (last 30 days)
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  const recentHires = await Employee.find({
    tenantId,
    isActive: true,
    dateOfJoining: { $gte: thirtyDaysAgo },
  })
    .sort({ dateOfJoining: -1 })
    .limit(5)
    .select('firstName lastName employeeId designation dateOfJoining profileImage')
    .lean();

  // Department distribution
  const deptDist = await Employee.aggregate([
    { $match: { tenantId, isActive: true, status: { $in: ['active', 'on_leave'] } } },
    { $group: { _id: '$department', count: { $sum: 1 } } },
  ]);
  const deptIds = deptDist.map((d) => d._id).filter(Boolean);
  const depts = await Department.find({ _id: { $in: deptIds } }).select('name').lean();
  const deptMap = {};
  depts.forEach((d) => { deptMap[String(d._id)] = d.name; });
  const departmentDistribution = deptDist
    .map((d) => ({ name: deptMap[String(d._id)] || 'Unassigned', count: d.count }))
    .sort((a, b) => b.count - a.count);

  return ok(res, {
    stats: {
      totalEmployees,
      activeEmployees,
      onLeave,
      totalDepartments,
      todayPresent,
      todayAbsent,
      pendingLeaves,
    },
    latestPayroll,
    recentHires,
    departmentDistribution,
  });
});
