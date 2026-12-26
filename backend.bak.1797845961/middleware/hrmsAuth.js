import { asyncHandler } from '../utils/asyncHandler.js';
import { fail } from '../utils/apiResponse.js';
import { HrmsUser as BaseHrmsUser } from '../models/apps/ascentiq-hrms/HrmsUser.js';
import { Tenant } from '../models/core/Tenant.js';
import { getTenantConnection } from '../services/tenant/tenantDb.js';
import { extractHrmsToken, verifyHrmsToken } from '../services/hrms/hrmsAuthService.js';

// Helper — tenant-scoped HrmsUser model
async function hrmsUserModel(tenantId) {
  const conn = await getTenantConnection(tenantId);
  return conn.models.HrmsUser || conn.model('HrmsUser', BaseHrmsUser.schema);
}

// Resolve a tenant DB model from JWT payload — try tenantId first, else scan
async function findHrmsUserFromPayload(payload) {
  // 1. If JWT has tenantId, use it directly
  if (payload.tenantId) {
    try {
      const M = await hrmsUserModel(payload.tenantId);
      const u = await M.findById(payload.sub);
      if (u) return { user: u, tenantId: payload.tenantId };
    } catch (e) { /* fall through to scan */ }
  }

  // 2. Fallback — scan active tenants for this user (dev safety)
  try {
    const tenants = await Tenant.find({ isActive: true }).lean();
    for (const t of tenants) {
      try {
        const M = await hrmsUserModel(t._id);
        const u = await M.findById(payload.sub);
        if (u) return { user: u, tenantId: t._id };
      } catch { /* skip unprovisioned */ }
    }
  } catch (e) { /* ignore */ }

  return { user: null, tenantId: null };
}

// Check the tenant's HRMS subscription is active (not expired)
async function checkHrmsSubscription(tenantId) {
  try {
    const tenant = await Tenant.findById(tenantId).lean();
    if (!tenant) return { ok: false, reason: 'Tenant not found' };

    const hrmsApp = (tenant.activeApps || []).find(a => a.appSlug === 'ascentiq-hrms');
    if (!hrmsApp) return { ok: false, reason: 'HRMS is not subscribed for this tenant' };
    if (hrmsApp.status !== 'active') {
      return { ok: false, reason: 'HRMS subscription is not active' };
    }
    if (hrmsApp.expiresAt && new Date(hrmsApp.expiresAt) < new Date()) {
      return { ok: false, reason: 'HRMS subscription has expired' };
    }
    return { ok: true };
  } catch (e) {
    // Fail open on DB error — log but don't block
    console.error('[hrmsAuth] subscription check failed:', e.message);
    return { ok: true };
  }
}

/**
 * HRMS-specific auth. Loads HrmsUser from tenant DB using JWT.
 * Sets:
 *   req.hrmsUser      — full HrmsUser document (tenant-scoped)
 *   req.hrmsTenantId  — tenant ObjectId
 *   req.user          — lightweight alias (tenantId, role, isOwner)
 */
export const verifyHrmsAuth = asyncHandler(async (req, res, next) => {
  const token = extractHrmsToken(req);
  if (!token) return fail(res, 'Authentication required', 401);

  const payload = verifyHrmsToken(token);
  if (!payload) return fail(res, 'Invalid or expired token', 401);

  const { user, tenantId } = await findHrmsUserFromPayload(payload);
  if (!user || !user.isActive) return fail(res, 'User not found or inactive', 401);

  // ═══ SUBSCRIPTION CHECK ═══
  const sub = await checkHrmsSubscription(tenantId);
  if (!sub.ok) {
    return fail(res, sub.reason, 403);
  }

  req.hrmsUser = user;
  req.hrmsTenantId = tenantId;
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

  const { user, tenantId } = await findHrmsUserFromPayload(payload);
  if (user && user.isActive) {
    req.hrmsUser = user;
    req.hrmsTenantId = tenantId;
    req.user = {
      _id: user._id,
      tenantId,
      role: user.role,
      isOwner: user.isOwner,
      name: user.name,
      email: user.email,
    };
  }
  next();
});

/**
 * Require finance role: admin OR accountant.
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
 * View-only roles: admin, manager, accountant.
 */
export const requireHrmsViewer = (req, res, next) => {
  if (!req.hrmsUser) return fail(res, 'Authentication required', 401);
  const role = req.hrmsUser.role;
  if (['hrms_admin', 'hrms_manager', 'hrms_accountant'].includes(role)) return next();
  return fail(res, 'Access denied', 403);
};

/**
 * Write-only roles: admin, manager.
 */
export const requireHrmsWrite = (req, res, next) => {
  if (!req.hrmsUser) return fail(res, 'Authentication required', 401);
  const role = req.hrmsUser.role;
  if (['hrms_admin', 'hrms_manager'].includes(role)) return next();
  return fail(res, 'Write access denied for your role', 403);
};
