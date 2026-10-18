import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail } from '../../../utils/apiResponse.js';
import { HrmsUser } from '../../../models/apps/ascentiq-hrms/HrmsUser.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { Plan } from '../../../models/core/Plan.js';
import { Subscription } from '../../../models/core/Subscription.js';
import { signHrmsToken } from '../../../services/hrms/hrmsAuthService.js';
import { toSlug } from '../../../utils/slug.js';
import { PlatformSetting } from '../../../models/core/PlatformSetting.js';
import { logger } from '../../../config/logger.js';

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

/**
 * POST /api/apps/hrms/auth/register
 * Register new HRMS organization + owner account.
 */
export const hrmsRegister = asyncHandler(async (req, res) => {
  const { name, email, password, organizationName, phone } = req.body;

  if (!name || !email || !password || !organizationName) {
    return fail(res, 'name, email, password, organizationName are required', 400);
  }

  // Check if email already exists
  const existing = await HrmsUser.findOne({ email: email.toLowerCase() });
  if (existing) return fail(res, 'Email already registered', 409);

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
    branding: {
      logoUrl: '',
      primaryColor: '#3B82F6',   // HRMS uses blue default
      font: 'Inter',
    },
  });

  // Create HRMS owner user
  const passwordHash = await HrmsUser.hashPassword(password);
  const hrmsUser = await HrmsUser.create({
    name,
    email: email.toLowerCase(),
    phone: phone || '',
    passwordHash,
    tenantId: tenant._id,
    role: 'hrms_admin',
    isOwner: true,
    emailVerified: true,  // Auto-verified for now
  });

  // Attach hrms to tenant
  tenant.ownerId = hrmsUser._id;   // for reference
  await tenant.save();

  // Start 14-day trial — auto-activate HRMS app + create trial subscription
  const trialDays = settings.trialDays ?? 14;
  const now = new Date();
  const trialEnd = new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000);

  // Find cheapest HRMS plan
  const plan = await Plan.findOne({
    productSlug: 'ascentiq-hrms',
    isActive: true,
  }).sort({ price: 1 });

  const sub = await Subscription.create({
    userId: hrmsUser._id,
    tenantId: tenant._id,
    planId: plan?._id || null,
    productSlug: 'ascentiq-hrms',
    status: plan && plan.price > 0 ? 'trialing' : 'active',
    currentPeriodStart: now,
    currentPeriodEnd: plan && plan.price > 0 ? trialEnd : new Date(now.getTime() + 36500 * 24 * 60 * 60 * 1000),
    trialStart: plan && plan.price > 0 ? now : null,
    trialEnd: plan && plan.price > 0 ? trialEnd : null,
    gateway: 'manual',
    priceSnapshot: plan
      ? { price: plan.price, currency: plan.currency, interval: plan.interval }
      : { price: 0, currency: 'INR', interval: 'month' },
  });

  // Activate HRMS in tenant
  tenant.activeApps.push({
    appSlug: 'ascentiq-hrms',
    status: 'active',
    planSlug: plan?.slug || null,
    subscriptionId: sub._id,
    activatedAt: now,
    expiresAt: plan && plan.price > 0 ? trialEnd : null,
  });
  await tenant.save();

  // Sign token
  const token = signHrmsToken(hrmsUser);
  res.cookie('hrms_token', token, COOKIE_OPTS);

  logger.info(`HRMS org registered: ${organizationName} (${tenant._id})`);

  return created(res, {
    user: hrmsUser.toPublicJSON(),
    tenant: { id: tenant._id, name: tenant.name, slug: tenant.slug },
    trialEnd: plan && plan.price > 0 ? trialEnd : null,
    token,
  }, 'HRMS organization registered');
});

/**
 * POST /api/apps/hrms/auth/login
 */
export const hrmsLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return fail(res, 'Email and password required', 400);

  const user = await HrmsUser.findOne({ email: email.toLowerCase() })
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
  const tenant = await Tenant.findById(req.hrmsUser.tenantId);
  return ok(res, {
    user: req.hrmsUser.toPublicJSON(),
    tenant: tenant ? { id: tenant._id, name: tenant.name, slug: tenant.slug } : null,
  });
});

/**
 * PATCH /api/apps/hrms/auth/me
 */
export const hrmsUpdateMe = asyncHandler(async (req, res) => {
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
