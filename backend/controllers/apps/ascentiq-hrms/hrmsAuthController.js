import crypto from 'crypto';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail } from '../../../utils/apiResponse.js';
import { HrmsUser as BaseHrmsUser } from '../../../models/apps/ascentiq-hrms/HrmsUser.js';
import { TenantAppConfig } from '../../../models/core/TenantAppConfig.js';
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
import { sendTenantMail } from '../../../services/email/emailService.js';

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


function tenantBrandingPayload(tenant, cfg) {
  return {
    id: tenant._id,
    name: cfg?.publishConfig?.workspaceName || tenant.name,
    slug: tenant.slug,
    logoUrl: cfg?.publishConfig?.logoUrl || cfg?.theme?.logoUrl || tenant.branding?.logoUrl || '',
    primaryColor: cfg?.theme?.primaryColor || tenant.branding?.primaryColor || '#22C79A',
  };
}

// helper: find tenant from request (body.workspace / body.tenantSlug / header)
async function resolveTenantFromReq(req) {
  const slug = (req.body?.slug || req.body?.workspace || req.body?.tenantSlug || req.params?.tenantSlug || req.headers['x-tenant-slug'] || '').toString().trim().toLowerCase();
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
  const { email, password } = req.body || {};
  const slug = (req.body?.slug || req.body?.tenantSlug || req.body?.workspace || req.params?.tenantSlug || req.headers['x-tenant-slug'] || '').toString().trim().toLowerCase();

  if (!email || !password) return fail(res, 'Email and password required', 400);
  if (!slug) return fail(res, 'Workspace slug is required', 400);

  const emailLower = email.toLowerCase().trim();

  const tenant = await Tenant.findOne({ slug, isActive: true }).lean();
  if (!tenant) return fail(res, 'Workspace not found', 404, { code: 'WORKSPACE_NOT_FOUND' });

  const appSlug = 'ascentiq-hrms';
  const activeApp = (tenant.activeApps || []).find((a) => a.appSlug === appSlug);
  if (!activeApp) return fail(res, 'This app is not provisioned for your workspace.', 403, { code: 'APP_NOT_FOUND' });
  if (activeApp.status !== 'active') return fail(res, 'This app has been disabled by your workspace admin.', 403, { code: 'APP_DISABLED' });
  if (activeApp.expiresAt && new Date(activeApp.expiresAt) < new Date())
    return fail(res, 'Your subscription has expired. Contact your workspace admin.', 402, { code: 'SUBSCRIPTION_EXPIRED' });

  const cfg = await TenantAppConfig.findOne({ tenantId: tenant._id, appSlug }).lean();
  if (cfg && cfg.isActive === false)
    return fail(res, 'This app has been disabled by your workspace admin.', 403, { code: 'APP_DISABLED' });

  const integ = tenant.integrations || {};
  const appConfig = {
    workspaceName: cfg?.publishConfig?.workspaceName || tenant.name,
    logoUrl: cfg?.publishConfig?.logoUrl || tenant.branding?.logoUrl || '',
    primaryColor: tenant.branding?.primaryColor || '#22C79A',
    smtp: { mode: integ.smtp?.mode || 'platform', url: integ.smtp?.url || '', fromEmail: integ.smtp?.fromEmail || '', fromName: integ.smtp?.fromName || '' },
    storage: { mode: integ.storage?.mode || 'platform', provider: integ.storage?.provider || 'cloudinary', cloudName: integ.storage?.cloudName || '', folder: integ.storage?.folder || '' },
    sftp: { mode: integ.sftp?.mode || 'platform' },
  };

  const HrmsUser = await hrmsUserModel(tenant._id);
  const user = await HrmsUser.findOne({ email: emailLower })
    .select('+passwordHash +loginAttempts +lockedUntil');

  if (!user) return fail(res, 'This account does not belong to this workspace', 403, { code: 'NOT_A_MEMBER' });

  if (user.isLocked) return fail(res, 'Account locked. Try again later.', 423);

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
    tenant: tenantBrandingPayload(tenant, cfg),
    appConfig,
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
    tenant: tenant ? tenantBrandingPayload(tenant, await TenantAppConfig.findOne({ tenantId: tenant._id, appSlug: 'ascentiq-hrms' }).lean()) : null,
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
  const { email, slug, appSlug = 'ascentiq-hrms' } = req.body || {};
  if (!email) return fail(res, 'Email required', 400);
  if (!slug) return fail(res, 'Workspace slug is required', 400);

  const emailLower = email.toLowerCase().trim();
  const tenant = await Tenant.findOne({ slug: String(slug).trim().toLowerCase(), isActive: true }).lean();
  if (!tenant) return fail(res, 'Workspace not found', 404, { code: 'WORKSPACE_NOT_FOUND' });

  const M = await hrmsUserModel(tenant._id);
  const user = await M.findOne({ email: emailLower }).select('_id name email').lean();
  if (!user) return ok(res, { sent: true }, 'If this email exists, a reset link was sent');

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');

  await M.updateOne(
    { _id: user._id },
    { $set: { passwordResetToken: hashed, passwordResetExpires: new Date(Date.now() + RESET_TTL_MS) } }
  );

  const resetUrl = `${process.env.FRONTEND_URL}/apps/${tenant.slug}/${appSlug}/reset-password/${rawToken}`;
  logger.info(`[hrmsForgotPassword] RESET URL: ${resetUrl}`);

  try {
    const html = `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
      <h2 style="color:#111">Reset your password</h2>
      <p>Hi ${user.name || 'there'},</p>
      <p>We received a request to reset your password for <b>${tenant.name}</b> (${tenant.slug}).</p>
      <p><a href="${resetUrl}" style="display:inline-block;background:#22C79A;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Reset password</a></p>
      <p style="color:#666;font-size:12px">Or paste this link: ${resetUrl}</p>
      <p style="color:#666;font-size:12px">This link expires in 30 minutes. If you didn't request it, ignore this email.</p>
    </div>`;
    await sendTenantMail(tenant._id, { to: user.email, subject: `Reset your ${tenant.name} HRMS password`, html });
  } catch (e) {
    if (e.code === 'SMTP_NOT_CONFIGURED') {
      return fail(res, 'Email is not configured for this workspace. Ask your workspace admin to set up SMTP in Settings.', 409, { code: 'SMTP_NOT_CONFIGURED' });
    }
    logger.error('[hrmsForgotPassword] email failed: ' + e.message);
    return fail(res, 'Could not send reset email. Try again later.', 500);
  }

  return ok(res, { sent: true }, 'If this email exists, a reset link was sent');
});

// ════════════════════════════════════════════════════════════════════
//  Reset password — apply new password with token
// ════════════════════════════════════════════════════════════════════
export const hrmsResetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password, slug } = req.body || {};

  if (!token) return fail(res, 'Invalid reset link', 400);
  if (!password || password.length < 8) return fail(res, 'Password must be at least 8 characters', 400);
  if (!slug) return fail(res, 'Workspace slug is required', 400);

  const tenant = await Tenant.findOne({ slug: String(slug).trim().toLowerCase(), isActive: true }).lean();
  if (!tenant) return fail(res, 'Workspace not found', 404);

  const M = await hrmsUserModel(tenant._id);
  const hashed = crypto.createHash('sha256').update(token).digest('hex');

  const u = await M.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordHash');

  if (!u) return fail(res, 'Invalid or expired reset link', 400);

  u.passwordHash = await M.hashPassword(password);
  u.passwordResetToken = null;
  u.passwordResetExpires = null;
  await u.save();

  return ok(res, null, 'Password reset successfully');
});
