import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail, paginated } from '../../../utils/apiResponse.js';
import { getPagination, getSort } from '../../../utils/pagination.js';
import { Department as BaseDepartment } from '../../../models/apps/ascentiq-hrms/Department.js';
import { Employee as BaseEmployee } from '../../../models/apps/ascentiq-hrms/Employee.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

export const listDepartments = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);
  const sort = getSort(req.query.sort, { name: 1 });

  const filter = { tenantId, isActive: true };
  if (req.query.q) filter.name = { $regex: req.query.q, $options: 'i' };

  const [items, total] = await Promise.all([
    Department.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('head', 'firstName lastName employeeId')
      .populate('parentDepartment', 'name code')
      .lean(),
    Department.countDocuments(filter),
  ]);

  // Enrich with employee count
  const ids = items.map((d) => d._id);
  const counts = await Employee.aggregate([
    { $match: { tenantId, department: { $in: ids }, isActive: true } },
    { $group: { _id: '$department', count: { $sum: 1 } } },
  ]);
  const countMap = {};
  counts.forEach((c) => { countMap[String(c._id)] = c.count; });
  items.forEach((d) => { d.employeeCount = countMap[String(d._id)] || 0; });

  return paginated(res, items, { page, limit, total });
});

export const getDepartment = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const department = await Department.findOne({ _id: req.params.id, tenantId })
    .populate('head', 'firstName lastName employeeId')
    .populate('parentDepartment', 'name code');

  if (!department) return fail(res, 'Department not found', 404);
  return ok(res, { department });
});

export const createDepartment = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const existing = await Department.findOne({ tenantId, code: req.body.code });
  if (existing) return fail(res, 'Department code already exists', 409);

  const department = await Department.create({
    ...req.body,
    tenantId,
    createdBy: req.hrmsUser._id,
  });

  return created(res, { department }, 'Department created');
});

export const updateDepartment = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const department = await Department.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    { $set: { ...req.body, updatedBy: req.hrmsUser._id } },
    { new: true, runValidators: true }
  );
  if (!department) return fail(res, 'Department not found', 404);
  return ok(res, { department }, 'Department updated');
});

export const deleteDepartment = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const employeeCount = await Employee.countDocuments({
    tenantId,
    department: req.params.id,
    isActive: true,
  });
  if (employeeCount > 0) {
    return fail(res, `Cannot delete — ${employeeCount} employees assigned`, 400);
  }

  const department = await Department.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    { $set: { isActive: false, deletedAt: new Date(), updatedBy: req.hrmsUser._id } },
    { new: true }
  );
  if (!department) return fail(res, 'Department not found', 404);
  return ok(res, { id: department._id }, 'Department deleted');
});
