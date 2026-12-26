import crypto from 'crypto';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail } from '../../../utils/apiResponse.js';
import { HrmsUser as BaseHrmsUser } from '../../../models/apps/ascentiq-hrms/HrmsUser.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { Plan } from '../../../models/core/Plan.js';
import { Subscription } from '../../../models/core/Subscription.js';
import { signHrmsToken } from '../../../services/hrms/hrmsAuthService.js';
import { toSlug } from '../../../utils/slug.js';
import { PlatformSetting } from '../../../models/core/PlatformSetting.js';
import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { provisionTenantDb } from '../../../services/tenant/tenantProvision.js';
import { getTenantConnection } from '../../../services/tenant/tenantDb.js';
import { logger } from '../../../config/logger.js';
import { sendResetEmail } from '../../../services/mailer.js';

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// helper: HrmsUser model from a tenant DB
async function hrmsUserModel(tenantId) {
  const conn = await getTenantConnection(tenantId);
  return conn.models.HrmsUser || conn.model('HrmsUser', BaseHrmsUser.schema);
}

// helper: find tenant from request (body.workspace / body.tenantSlug / header)
async function resolveTenantFromReq(req) {
  const slug = (req.body?.workspace || req.body?.tenantSlug || req.headers['x-tenant-slug'] || '').toString().trim().toLowerCase();
  if (!slug) return null;
  return Tenant.findOne({ slug });
}

/**
 * POST /api/apps/hrms/auth/register
 * Register new HRMS organization + owner account.
 */
export const hrmsRegister = asyncHandler(async (req, res) => {
  const { name, email, password, organizationName, phone } = req.body;

  if (!name || !email || !password || !organizationName) {
    return fail(res, 'name, email, password, organizationName are required', 400);
  }

  const emailLower = email.toLowerCase();

  // Check platform flag — is signup allowed?
  const settings = await PlatformSetting.getGlobal();
  if (!settings.signupOpen) {
    return fail(res, 'Signups are currently closed', 403);
  }

  // Create tenant (HRMS org)
  const slugBase = toSlug(organizationName) || 'hrms-org';
  let slug = slugBase;
  let counter = 1;
  while (await Tenant.findOne({ slug })) {
    slug = `${slugBase}-${counter}`;
    counter++;
  }

  const tenant = await Tenant.create({
    name: organizationName,
    slug,
    isActive: true,
    isHrmsOrg: true,
    activeApps: [],
    dbMode: 'platform',
    dbStatus: 'pending',
    branding: {
      logoUrl: '',
      primaryColor: '#3B82F6',
      font: 'Inter',
    },
  });

  // Provision tenant DB collections before inserting anything
  await provisionTenantDb(tenant._id);
  tenant.dbStatus = 'ready';
  await tenant.save();

  // Resolve HrmsUser model on tenant DB
  const HrmsUser = await hrmsUserModel(tenant._id);

  // Check email uniqueness inside this new tenant DB (should be empty, but be safe)
  const existing = await HrmsUser.findOne({ email: emailLower });
  if (existing) return fail(res, 'Email already registered', 409);

  // Create HRMS owner user in tenant DB
  const passwordHash = await HrmsUser.hashPassword(password);
  const hrmsUser = await HrmsUser.create({
    name,
    email: emailLower,
    phone: phone || '',
    passwordHash,
    tenantId: tenant._id,
    role: 'hrms_admin',
    isOwner: true,
    emailVerified: true,
  });

  // Attach hrms to tenant
  tenant.ownerId = hrmsUser._id;
  await tenant.save();

  // Start 14-day trial — auto-activate HRMS app + create trial subscription
  const now = new Date();
  const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const plan = await Plan.findOne({ productSlug: 'hrms', isActive: true }).sort({ sortOrder: 1 });

  const sub = await Subscription.create({
    userId: hrmsUser._id,
    tenantId: tenant._id,
    planId: plan?._id || null,
    productSlug: 'hrms',
    status: 'trialing',
    currentPeriodStart: now,
    currentPeriodEnd: trialEnd,
    gateway: 'manual',
    priceSnapshot: plan ? { price: plan.price, currency: plan.currency, interval: plan.interval } : {},
  });

  // Activate HRMS app on tenant (mirrors existing logic)
  try {
    const { activateTenantApp } = await import('../../../services/subscription/subscriptionService.js');
    await activateTenantApp(tenant._id, 'hrms', plan?.slug || null, sub._id, trialEnd);
  } catch (e) {
    logger.warn('trial activate failed: ' + e.message);
  }

  const token = signHrmsToken(hrmsUser);
  res.cookie('hrms_token', token, COOKIE_OPTS);

  return created(res, {
    user: hrmsUser.toPublicJSON(),
    token,
    tenant: { id: tenant._id, name: tenant.name, slug: tenant.slug },
  }, 'Organization registered');
});

/**
 * POST /api/apps/hrms/auth/login
 */
export const hrmsLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return fail(res, 'Email and password required', 400);

  const emailLower = email.toLowerCase();

  // 1. Try tenant from request (workspace slug or header)
  let tenant = await resolveTenantFromReq(req);

  // 2. Fallback: scan tenants for a matching HrmsUser (dev convenience)
  if (!tenant) {
    const allTenants = await Tenant.find({ isActive: true }).lean();
    for (const t of allTenants) {
      try {
        const M = await hrmsUserModel(t._id);
        const found = await M.findOne({ email: emailLower }).select('_id').lean();
        if (found) { tenant = t; break; }
      } catch { /* skip unprovisioned/errored tenants */ }
    }
  }

  if (!tenant) return fail(res, 'Invalid credentials', 401);

  const HrmsUser = await hrmsUserModel(tenant._id);
  const user = await HrmsUser.findOne({ email: emailLower })
    .select('+passwordHash +loginAttempts +lockedUntil');

  if (!user) return fail(res, 'Invalid credentials', 401);

  if (user.isLocked) {
    return fail(res, 'Account locked. Try again later.', 423);
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    await user.registerFailedLogin();
    return fail(res, 'Invalid credentials', 401);
  }

  await user.registerSuccessfulLogin(req.ip);

  const token = signHrmsToken(user);
  res.cookie('hrms_token', token, COOKIE_OPTS);

  return ok(res, {
    user: user.toPublicJSON(),
    token,
    tenant: { id: tenant._id, name: tenant.name, slug: tenant.slug },
  }, 'Login successful');
});

/**
 * POST /api/apps/hrms/auth/logout
 */
export const hrmsLogout = asyncHandler(async (_req, res) => {
  res.clearCookie('hrms_token', { ...COOKIE_OPTS, maxAge: 0 });
  return ok(res, null, 'Logged out');
});

/**
 * GET /api/apps/hrms/auth/me
 */
export const hrmsMe = asyncHandler(async (req, res) => {
  const tenantId = req.hrmsUser?.tenantId;
  const HrmsUser = await hrmsUserModel(tenantId);
  const user = await HrmsUser.findById(req.hrmsUser._id);
  const tenant = await Tenant.findById(tenantId);
  return ok(res, {
    user: user ? user.toPublicJSON() : req.hrmsUser.toPublicJSON(),
    tenant: tenant ? { id: tenant._id, name: tenant.name, slug: tenant.slug } : null,
  });
});

/**
 * PATCH /api/apps/hrms/auth/me
 */
export const hrmsUpdateMe = asyncHandler(async (req, res) => {
  const tenantId = req.hrmsUser?.tenantId;
  const HrmsUser = await hrmsUserModel(tenantId);

  const allowed = ['name', 'phone', 'designation', 'avatar', 'locale'];
  const updates = {};
  for (const k of allowed) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }

  const user = await HrmsUser.findByIdAndUpdate(
    req.hrmsUser._id,
    { $set: { ...updates, updatedBy: req.hrmsUser._id } },
    { new: true }
  );

  return ok(res, { user: user.toPublicJSON() }, 'Profile updated');
});

/**
 * PATCH /api/apps/hrms/auth/password
 */
export const hrmsChangePassword = asyncHandler(async (req, res) => {
  const tenantId = req.hrmsUser?.tenantId;
  const HrmsUser = await hrmsUserModel(tenantId);

  const { oldPassword, currentPassword, newPassword } = req.body;
  const old = oldPassword || currentPassword;

  if (!old || !newPassword) return fail(res, 'oldPassword and newPassword required', 400);
  if (newPassword.length < 8) return fail(res, 'Password must be at least 8 characters', 400);

  const user = await HrmsUser.findById(req.hrmsUser._id).select('+passwordHash');
  const valid = await user.comparePassword(old);
  if (!valid) return fail(res, 'Current password is incorrect', 401);

  user.passwordHash = await HrmsUser.hashPassword(newPassword);
  await user.save();

  return ok(res, null, 'Password changed');
});

// ════════════════════════════════════════════════════════════════════
//  Admin — change a user's role
// ════════════════════════════════════════════════════════════════════
export const updateUserRole = asyncHandler(async (req, res) => {
  const tenantId = req.hrmsUser?.tenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const HrmsUser = await hrmsUserModel(tenantId);

  const { role } = req.body || {};
  const allowed = ['hrms_admin', 'hrms_manager', 'hrms_accountant', 'hrms_employee'];
  if (!role || !allowed.includes(role)) {
    return fail(res, `role must be one of: ${allowed.join(', ')}`, 400);
  }

  const user = await HrmsUser.findOne({ _id: req.params.id, tenantId });
  if (!user) return fail(res, 'User not found', 404);

  // Guard: cannot demote the last owner/admin
  if (user.role === 'hrms_admin' && role !== 'hrms_admin') {
    const adminCount = await HrmsUser.countDocuments({ tenantId, role: 'hrms_admin', isActive: true });
    if (adminCount <= 1) {
      return fail(res, 'Cannot change role — this is the only admin for the tenant', 400);
    }
  }

  user.role = role;
  await user.save();

  return ok(res, { user: user.toPublicJSON() }, 'Role updated');
});


// ════════════════════════════════════════════════════════════════════
//  Forgot password — send reset link
// ════════════════════════════════════════════════════════════════════
const RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes

export const hrmsForgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body || {};
  if (!email) return fail(res, 'Email required', 400);
  const emailLower = email.toLowerCase().trim();

  // Scan active tenants for a matching HrmsUser
  let target = null;
  try {
    const tenants = await Tenant.find({ isActive: true }).lean();
    for (const t of tenants) {
      try {
        const M = await hrmsUserModel(t._id);
        const found = await M.findOne({ email: emailLower }).select('_id').lean();
        if (found) { target = { tenant: t, userId: found._id }; break; }
      } catch { /* skip unprovisioned tenant */ }
    }
  } catch (e) {
    logger.warn('[hrmsForgotPassword] tenant scan error: ' + e.message);
  }

  // Always respond OK so we don't leak account existence
  if (!target) {
    return ok(res, { sent: true }, 'If this email exists, a reset link was sent');
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');

  try {
    const M = await hrmsUserModel(target.tenant._id);
    await M.updateOne(
      { _id: target.userId },
      { $set: { passwordResetToken: hashed, passwordResetExpires: new Date(Date.now() + RESET_TTL_MS) } }
    );
  } catch (e) {
    logger.error('[hrmsForgotPassword] save token failed: ' + e.message);
    return fail(res, 'Could not process reset request', 500);
  }

  const resetUrl = `${process.env.FRONTEND_URL}/apps/hrms/reset-password/${rawToken}`;
  logger.info(`[hrmsForgotPassword] RESET URL: ${resetUrl}`);

  try {
    await sendResetEmail({ to: user?.email || email, name: user?.name || '', resetUrl });
    logger.info(`[hrmsForgotPassword] reset link sent to ${emailLower}`);
  } catch (e) {
    logger.error('[hrmsForgotPassword] email failed: ' + e.message);
    // Don't leak failure — still return OK
  }

  return ok(res, { sent: true }, 'If this email exists, a reset link was sent');
});

// ════════════════════════════════════════════════════════════════════
//  Reset password — apply new password with token
// ════════════════════════════════════════════════════════════════════
export const hrmsResetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body || {};

  if (!token) return fail(res, 'Invalid reset link', 400);
  if (!password || password.length < 8) return fail(res, 'Password must be at least 8 characters', 400);

  const hashed = crypto.createHash('sha256').update(token).digest('hex');

  let found = null;
  try {
    const tenants = await Tenant.find({ isActive: true }).lean();
    for (const t of tenants) {
      try {
        const M = await hrmsUserModel(t._id);
        const u = await M.findOne({
          passwordResetToken: hashed,
          passwordResetExpires: { $gt: new Date() },
        }).select('+passwordHash');
        if (u) { found = { Model: M, user: u }; break; }
      } catch { /* skip */ }
    }
  } catch (e) {
    logger.error('[hrmsResetPassword] tenant scan error: ' + e.message);
  }

  if (!found) return fail(res, 'Invalid or expired reset link', 400);

  try {
    found.user.passwordHash = await found.Model.hashPassword(password);
    found.user.passwordResetToken = null;
    found.user.passwordResetExpires = null;
    await found.user.save();
  } catch (e) {
    logger.error('[hrmsResetPassword] update failed: ' + e.message);
    return fail(res, 'Could not reset password', 500);
  }

  return ok(res, null, 'Password reset successfully');
});
