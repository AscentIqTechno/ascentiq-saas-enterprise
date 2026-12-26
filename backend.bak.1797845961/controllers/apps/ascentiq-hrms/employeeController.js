import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail, paginated } from '../../../utils/apiResponse.js';
import { getPagination, getSort } from '../../../utils/pagination.js';
import { Employee as BaseEmployee } from '../../../models/apps/ascentiq-hrms/Employee.js';
import { Department as BaseDepartment } from '../../../models/apps/ascentiq-hrms/Department.js';
import { HrmsUser as BaseHrmsUser } from '../../../models/apps/ascentiq-hrms/HrmsUser.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

// Generate next employee ID
async function nextEmployeeId(tenantId) {
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const last = await Employee.findOne({ tenantId }).sort({ createdAt: -1 });
  if (!last || !last.employeeId) return 'EMP-001';
  const match = last.employeeId.match(/EMP-(\d+)/);
  if (!match) return 'EMP-001';
  const num = parseInt(match[1], 10) + 1;
  return 'EMP-' + String(num).padStart(3, '0');
}

export const listEmployees = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const HrmsUser = await resolveModel(tenantId, 'HrmsUser', BaseHrmsUser);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);
  const sort = getSort(req.query.sort, { createdAt: -1 });

  const filter = { tenantId, isActive: true };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.department) filter.department = req.query.department;
  if (req.query.employmentType) filter.employmentType = req.query.employmentType;

  if (req.query.q) {
    filter.$or = [
      { firstName: { $regex: req.query.q, $options: 'i' } },
      { lastName: { $regex: req.query.q, $options: 'i' } },
      { email: { $regex: req.query.q, $options: 'i' } },
      { employeeId: { $regex: req.query.q, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Employee.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('department', 'name code')
      .populate('manager', 'firstName lastName employeeId')
      .lean(),
    Employee.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const getEmployee = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const HrmsUser = await resolveModel(tenantId, 'HrmsUser', BaseHrmsUser);
  const employee = await Employee.findOne({ _id: req.params.id, tenantId })
    .populate('department', 'name code')
    .populate('manager', 'firstName lastName employeeId')
    .populate('reportingTo', 'firstName lastName employeeId');

  if (!employee) return fail(res, 'Employee not found', 404);
  return ok(res, { employee });
});

/**
 * Create employee.
 * If `loginPassword` is present in body → also creates an HrmsUser
 * (login account) linked to this employee, so HR can hand over credentials.
 */
export const createEmployee = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const HrmsUser = await resolveModel(tenantId, 'HrmsUser', BaseHrmsUser);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const {
    loginPassword,
    loginEmail,
    loginRole,
    ...employeeData
  } = req.body;

  const employeeId = employeeData.employeeId || await nextEmployeeId(tenantId);

  const employee = await Employee.create({
    ...employeeData,
    employeeId,
    tenantId,
    createdBy: req.hrmsUser._id,
  });

  // ── Optional: create login account ──────────────────────────
  let loginAccount = null;
  if (loginPassword) {
    const email = (loginEmail || employee.email || '').toLowerCase().trim();

    if (!email) {
      // rollback employee if we can't make credentials
      await Employee.deleteOne({ _id: employee._id });
      return fail(res, 'Employee email is required to create a login account', 400);
    }
    if (String(loginPassword).length < 8) {
      await Employee.deleteOne({ _id: employee._id });
      return fail(res, 'Login password must be at least 8 characters', 400);
    }

    try {
      const passwordHash = await HrmsUser.hashPassword(loginPassword);
      const role = ['hrms_admin', 'hrms_manager', 'hrms_accountant', 'hrms_employee'].includes(loginRole)
        ? loginRole
        : 'hrms_employee';

      loginAccount = await HrmsUser.create({
        tenantId,
        name: `${employee.firstName} ${employee.lastName || ''}`.trim() || employee.firstName,
        email,
        phone: employee.phone || '',
        passwordHash,
        role,
        isOwner: false,
        isActive: true,
        emailVerified: true,           // HR vouches for them
        employeeId: employee._id,      // ← link to Employee
        createdBy: req.hrmsUser._id,
      });
    } catch (err) {
      // rollback employee on duplicate email or any HrmsUser failure
      await Employee.deleteOne({ _id: employee._id });

      if (err?.code === 11000) {
        return fail(res, 'A login with this email already exists for this organization', 409);
      }
      throw err;
    }
  }

  return created(res, {
    employee,
    login: loginAccount
      ? { id: loginAccount._id, email: loginAccount.email, role: loginAccount.role }
      : null,
  }, 'Employee created');
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const HrmsUser = await resolveModel(tenantId, 'HrmsUser', BaseHrmsUser);

  // Never allow credential fields to leak into Employee updates
  const { loginPassword, loginEmail, loginRole, ...updates } = req.body;

  const employee = await Employee.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    { $set: { ...updates, updatedBy: req.hrmsUser._id } },
    { new: true, runValidators: true }
  );
  if (!employee) return fail(res, 'Employee not found', 404);

  // Sync role change to the linked HrmsUser (if any)
  let roleChanged = false;
  const ALLOWED_ROLES = ['hrms_admin', 'hrms_manager', 'hrms_accountant', 'hrms_employee'];
  if (loginRole && ALLOWED_ROLES.includes(loginRole)) {
    const user = await HrmsUser.findOne({ tenantId, employeeId: employee._id });
    if (user && user.role !== loginRole) {
      // Guard: don't demote the last remaining admin
      if (user.role === 'hrms_admin' && loginRole !== 'hrms_admin') {
        const adminCount = await HrmsUser.countDocuments({ tenantId, role: 'hrms_admin', isActive: true });
        if (adminCount <= 1) {
          return fail(res, 'Cannot change role — this is the only admin for the tenant', 400);
        }
      }
      user.role = loginRole;
      await user.save();
      roleChanged = true;
    }
  }

  return ok(res, { employee, roleChanged }, 'Employee updated');
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const HrmsUser = await resolveModel(tenantId, 'HrmsUser', BaseHrmsUser);
  const employee = await Employee.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    { $set: { isActive: false, deletedAt: new Date(), updatedBy: req.hrmsUser._id } },
    { new: true }
  );
  if (!employee) return fail(res, 'Employee not found', 404);
  return ok(res, { id: employee._id }, 'Employee deleted');
});

export const getNextEmployeeId = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const HrmsUser = await resolveModel(tenantId, 'HrmsUser', BaseHrmsUser);
  const id = await nextEmployeeId(tenantId);
  return ok(res, { employeeId: id });
});

export const getEmployeeStats = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const Department = await resolveModel(tenantId, 'Department', BaseDepartment);
  const HrmsUser = await resolveModel(tenantId, 'HrmsUser', BaseHrmsUser);
  const [total, active, onLeave, resigned] = await Promise.all([
    Employee.countDocuments({ tenantId, isActive: true }),
    Employee.countDocuments({ tenantId, isActive: true, status: 'active' }),
    Employee.countDocuments({ tenantId, isActive: true, status: 'on_leave' }),
    Employee.countDocuments({ tenantId, isActive: true, status: 'resigned' }),
  ]);
  return ok(res, { total, active, onLeave, resigned });
});
