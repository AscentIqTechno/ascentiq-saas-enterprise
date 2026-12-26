import { asyncHandler } from '../utils/asyncHandler.js';
import { fail } from '../utils/apiResponse.js';
import { HrmsUser as BaseHrmsUser } from '../models/apps/ascentiq-hrms/HrmsUser.js';
import { Tenant } from '../models/core/Tenant.js';
import { TenantAppConfig } from '../models/core/TenantAppConfig.js';
import { getTenantConnection } from '../services/tenant/tenantDb.js';
import { extractHrmsToken, verifyHrmsToken } from '../services/hrms/hrmsAuthService.js';

async function hrmsUserModel(tenantId) {
  const conn = await getTenantConnection(tenantId);
  return conn.models.HrmsUser || conn.model('HrmsUser', BaseHrmsUser.schema);
}
async function findHrmsUserFromPayload(payload) {
  if (!payload.tenantId) return { user: null, tenantId: null };
  try {
    const M = await hrmsUserModel(payload.tenantId);
    const u = await M.findById(payload.sub);
    if (!u) return { user: null, tenantId: null };
    return { user: u, tenantId: payload.tenantId };
  } catch { return { user: null, tenantId: null }; }
}
async function checkHrmsSubscription(tenantId) {
  try {
    const tenant = await Tenant.findById(tenantId).lean();
    if (!tenant) return { ok: false, reason: 'Tenant not found' };
    if (!tenant.isActive) return { ok: false, reason: 'Workspace deactivated' };
    const hrmsApp = (tenant.activeApps || []).find(a => a.appSlug === 'ascentiq-hrms');
    if (!hrmsApp) return { ok: false, reason: 'HRMS is not subscribed for this tenant' };
    if (hrmsApp.status !== 'active') return { ok: false, reason: 'HRMS subscription is not active' };
    if (hrmsApp.expiresAt && new Date(hrmsApp.expiresAt) < new Date()) return { ok: false, reason: 'HRMS subscription has expired' };
    const cfg = await TenantAppConfig.findOne({ tenantId: tenant._id, appSlug: 'ascentiq-hrms' }).lean();
    if (cfg && cfg.isActive === false) return { ok: false, reason: 'HRMS has been disabled by your workspace admin' };
    return { ok: true };
  } catch (e) { console.error('[hrmsAuth] subscription check failed:', e.message); return { ok: false, reason: 'Subscription check failed' }; }
}
export const verifyHrmsAuth = asyncHandler(async (req, res, next) => {
  const token = extractHrmsToken(req);
  if (!token) return fail(res, 'Authentication required', 401);
  const payload = verifyHrmsToken(token);
  if (!payload) return fail(res, 'Invalid or expired token', 401);
  const { user, tenantId } = await findHrmsUserFromPayload(payload);
  if (!user || !user.isActive) return fail(res, 'User not found or inactive', 401);
  const urlSlug = req.params.tenantSlug;
  if (urlSlug) {
    const t = await Tenant.findById(tenantId).select('slug').lean();
    if (!t || t.slug !== String(urlSlug).toLowerCase()) return fail(res, 'Workspace mismatch', 403, { code: 'TENANT_MISMATCH' });
  }
  const sub = await checkHrmsSubscription(tenantId);
  if (!sub.ok) return fail(res, sub.reason, 403, { code: 'HRMS_ACCESS_DENIED' });
  req.hrmsUser = user; req.hrmsTenantId = tenantId;
  req.user = { _id: user._id, tenantId, role: user.role, isOwner: user.isOwner, name: user.name, email: user.email };
  const Tenant = (await import("../models/core/Tenant.js")).Tenant;
  const _t = await Tenant.findById(tenantId);
  if (_t) req.tenant = _t;
  next();
});
export const requireHrmsAdmin = (req, res, next) => { if (!req.hrmsUser) return fail(res, 'Authentication required', 401); if (req.hrmsUser.role !== 'hrms_admin') return fail(res, 'Admin access required', 403); next(); };
export const optionalHrmsAuth = asyncHandler(async (req, res, next) => {
  const token = extractHrmsToken(req);
  if (!token) return next();
  const payload = verifyHrmsToken(token);
  if (!payload) return next();
  const { user, tenantId } = await findHrmsUserFromPayload(payload);
  if (user && user.isActive) { req.hrmsUser = user; req.hrmsTenantId = tenantId; req.user = { _id: user._id, tenantId, role: user.role, isOwner: user.isOwner, name: user.name, email: user.email }; }
  next();
});
export const requireHrmsFinance = (req, res, next) => { if (!req.hrmsUser) return fail(res, 'Authentication required', 401); const role = req.hrmsUser.role; if (role !== 'hrms_admin' && role !== 'hrms_accountant') return fail(res, 'Finance access required', 403); next(); };
export const requireHrmsHr = (req, res, next) => { if (!req.hrmsUser) return fail(res, 'Authentication required', 401); const role = req.hrmsUser.role; if (role !== 'hrms_admin' && role !== 'hrms_manager') return fail(res, 'HR access required', 403); next(); };
export const requireHrmsViewer = (req, res, next) => { if (!req.hrmsUser) return fail(res, 'Authentication required', 401); const role = req.hrmsUser.role; if (['hrms_admin', 'hrms_manager', 'hrms_accountant'].includes(role)) return next(); return fail(res, 'Access denied', 403); };
export const requireHrmsWrite = (req, res, next) => { if (!req.hrmsUser) return fail(res, 'Authentication required', 401); const role = req.hrmsUser.role; if (['hrms_admin', 'hrms_manager'].includes(role)) return next(); return fail(res, 'Write access denied for your role', 403); };
