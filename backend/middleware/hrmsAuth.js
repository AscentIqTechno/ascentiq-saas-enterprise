import { asyncHandler } from '../utils/asyncHandler.js';
import { fail } from '../utils/apiResponse.js';
import { HrmsUser } from '../models/apps/ascentiq-hrms/HrmsUser.js';
import { extractHrmsToken, verifyHrmsToken } from '../services/hrms/hrmsAuthService.js';

/**
 * HRMS-specific auth. Loads HrmsUser from token.
 * Completely separate from platform auth.
 *
 * Sets:
 *   req.hrmsUser      — full HrmsUser document
 *   req.hrmsTenantId  — tenant ObjectId (from user doc OR JWT fallback)
 *   req.user          — lightweight alias for cross-app middleware
 *                       (e.g. enforceSubscription, which reads req.user.tenantId)
 */
export const verifyHrmsAuth = asyncHandler(async (req, res, next) => {
  const token = extractHrmsToken(req);
  if (!token) return fail(res, 'Authentication required', 401);

  const payload = verifyHrmsToken(token);
  if (!payload) return fail(res, 'Invalid or expired token', 401);

  const user = await HrmsUser.findById(payload.sub);
  if (!user || !user.isActive) return fail(res, 'User not found or inactive', 401);

  const tenantId = user.tenantId || payload.tenantId;

  req.hrmsUser = user;
  req.hrmsTenantId = tenantId;

  // Alias so platform middleware (enforceSubscription, etc.) can read it
  req.user = {
    _id: user._id,
    tenantId,
    role: user.role,
    isOwner: user.isOwner,
    name: user.name,
    email: user.email,
  };

  next();
});

/**
 * Require HRMS admin role.
 */
export const requireHrmsAdmin = (req, res, next) => {
  if (!req.hrmsUser) return fail(res, 'Authentication required', 401);
  if (req.hrmsUser.role !== 'hrms_admin') {
    return fail(res, 'Admin access required', 403);
  }
  next();
};

/**
 * Optional auth — sets req.hrmsUser if token present, continues regardless.
 */
export const optionalHrmsAuth = asyncHandler(async (req, res, next) => {
  const token = extractHrmsToken(req);
  if (!token) return next();

  const payload = verifyHrmsToken(token);
  if (!payload) return next();

  const user = await HrmsUser.findById(payload.sub);
  if (user && user.isActive) {
    const tenantId = user.tenantId || payload.tenantId;
    req.hrmsUser = user;
    req.hrmsTenantId = tenantId;
    req.user = {
      _id: user._id,
      tenantId,
      role: user.role,
      isOwner: user.isOwner,
    };
  }
  next();
});

/**
 * Require finance role: admin OR accountant.
 * Use on payroll / payout / salary-slip / report routes.
 */
export const requireHrmsFinance = (req, res, next) => {
  if (!req.hrmsUser) return fail(res, 'Authentication required', 401);
  const role = req.hrmsUser.role;
  if (role !== 'hrms_admin' && role !== 'hrms_accountant') {
    return fail(res, 'Finance access required', 403);
  }
  next();
};

/**
 * Require HR role: admin OR manager.
 * Use on employee / department / leave-approval routes.
 */
export const requireHrmsHr = (req, res, next) => {
  if (!req.hrmsUser) return fail(res, 'Authentication required', 401);
  const role = req.hrmsUser.role;
  if (role !== 'hrms_admin' && role !== 'hrms_manager') {
    return fail(res, 'HR access required', 403);
  }
  next();
};


/**
 * View-only roles: admin, manager, accountant can READ attendance/leaves/employees.
 * Employees excluded (they use /me endpoints).
 */
export const requireHrmsViewer = (req, res, next) => {
  if (!req.hrmsUser) return fail(res, 'Authentication required', 401);
  const role = req.hrmsUser.role;
  if (['hrms_admin', 'hrms_manager', 'hrms_accountant'].includes(role)) return next();
  return fail(res, 'Access denied', 403);
};

/**
 * Write-only roles: admin, manager can WRITE attendance/leaves/employees.
 * Accountants are read-only.
 */
export const requireHrmsWrite = (req, res, next) => {
  if (!req.hrmsUser) return fail(res, 'Authentication required', 401);
  const role = req.hrmsUser.role;
  if (['hrms_admin', 'hrms_manager'].includes(role)) return next();
  return fail(res, 'Write access denied for your role', 403);
};
