import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail, paginated } from '../../../utils/apiResponse.js';
import { getPagination, getSort } from '../../../utils/pagination.js';
import { LeaveRequest as BaseLeaveRequest } from '../../../models/apps/ascentiq-hrms/LeaveRequest.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

export const listLeaves = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);
  const sort = getSort(req.query.sort, { createdAt: -1 });

  const filter = { tenantId, isActive: true };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.employee) filter.employee = req.query.employee;
  if (req.query.leaveType) filter.leaveType = req.query.leaveType;

  const [items, total] = await Promise.all([
    LeaveRequest.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('employee', 'firstName lastName employeeId email')
      .lean(),
    LeaveRequest.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const createLeave = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const leave = await LeaveRequest.create({
    ...req.body,
    tenantId,
  });

  return created(res, { leave }, 'Leave request submitted');
});

export const approveLeave = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  const leave = await LeaveRequest.findOneAndUpdate(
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
  if (!leave) return fail(res, 'Leave not found', 404);
  return ok(res, { leave }, 'Leave approved');
});

export const rejectLeave = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  const leave = await LeaveRequest.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    {
      $set: {
        status: 'rejected',
        approvedBy: req.hrmsUser._id,
        approvedAt: new Date(),
        rejectionReason: req.body.reason || '',
      },
    },
    { new: true }
  );
  if (!leave) return fail(res, 'Leave not found', 404);
  return ok(res, { leave }, 'Leave rejected');
});

export const deleteLeave = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  const leave = await LeaveRequest.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    { $set: { isActive: false, deletedAt: new Date() } },
    { new: true }
  );
  if (!leave) return fail(res, 'Leave not found', 404);
  return ok(res, { id: leave._id }, 'Leave deleted');
});

// ════════════════════════════════════════════════════════════════════
//  ESS — my leaves
// ════════════════════════════════════════════════════════════════════
export const listMyLeaves = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  const employeeId = req.hrmsUser?.employeeId;

  if (!employeeId) {
    return ok(res, { data: [], pagination: { page: 1, limit: 0, total: 0 } }, 'No linked employee');
  }

  const { page, limit, skip } = getPagination(req.query);
  const filter = { tenantId, employee: employeeId, isActive: true };
  if (req.query.status) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    LeaveRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    LeaveRequest.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const createMyLeave = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const LeaveRequest = await resolveModel(tenantId, 'LeaveRequest', BaseLeaveRequest);
  const employeeId = req.hrmsUser?.employeeId;
  if (!employeeId) return fail(res, 'No linked employee record for this account', 400);

  const body = req.body || {};
  const leaveType = body.leaveType;
  const startRaw = body.fromDate || body.startDate;
  const endRaw = body.toDate || body.endDate;
  const reason = body.reason || '';

  if (!leaveType || !startRaw || !endRaw) {
    return fail(res, 'leaveType, fromDate and toDate are required', 400);
  }

  const start = new Date(startRaw);
  const end = new Date(endRaw);
  if (isNaN(start) || isNaN(end)) return fail(res, 'Invalid date', 400);
  if (end < start) return fail(res, 'toDate cannot be before fromDate', 400);

  const totalDays = Math.max(0.5, Math.round(((end - start) / (1000 * 60 * 60 * 24)) + 1));

  const leave = await LeaveRequest.create({
    tenantId,
    employee: employeeId,
    leaveType,
    fromDate: start,
    toDate: end,
    totalDays,
    reason,
    status: 'pending',
  });

  return created(res, { leave }, 'Leave request submitted');
});
