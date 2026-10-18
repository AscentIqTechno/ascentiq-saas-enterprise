import { Tenant } from '../../models/core/Tenant.js';
import { User } from '../../models/core/User.js';
import { Site } from '../../models/core/Site.js';
import { Subscription } from '../../models/core/Subscription.js';
import { Payment } from '../../models/core/Payment.js';
import { Product } from '../../models/core/Product.js';
import { ok, fail, created } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getPagination } from '../../utils/pagination.js';
import { log as auditLog } from '../../services/audit/index.js';

/* ═══════════════ TENANTS ═══════════════ */

export const listAllTenants = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const [tenants, total] = await Promise.all([
    Tenant.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('ownerId', 'name email')
      .lean(),
    Tenant.countDocuments({}),
  ]);

  const tenantIds = tenants.map((t) => t._id);
  const siteCounts = await Site.aggregate([
    { $match: { tenantId: { $in: tenantIds }, isActive: true } },
    { $group: { _id: '$tenantId', count: { $sum: 1 } } },
  ]);
  const siteCountMap = Object.fromEntries(siteCounts.map((s) => [s._id.toString(), s.count]));

  const enriched = tenants.map((t) => ({
    id: t._id,
    name: t.name,
    slug: t.slug,
    owner: t.ownerId ? { id: t.ownerId._id, name: t.ownerId.name, email: t.ownerId.email } : null,
    appsCount: (t.activeApps || []).length,
    appsList: (t.activeApps || []).map((a) => a.appSlug),
    sitesCount: siteCountMap[t._id.toString()] || 0,
    branding: t.branding,
    isActive: t.isActive,
    createdAt: t.createdAt,
  }));

  return ok(res, {
    tenants: enriched,
    count: enriched.length,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

export const getTenant = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findById(req.params.id).populate('ownerId', 'name email');
  if (!tenant) return fail(res, 'Tenant not found', 404);
  return ok(res, { tenant });
});

export const updateTenant = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const tenant = await Tenant.findById(req.params.id);
  if (!tenant) return fail(res, 'Tenant not found', 404);

  if (name) tenant.name = name;
  await tenant.save();

  await auditLog({
    action: 'admin.tenant_updated',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { tenantId: tenant._id, changes: { name } },
    message: `Admin updated tenant: ${tenant.slug}`,
  });

  return ok(res, { tenant }, 'Tenant updated');
});

export const toggleTenantActive = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findById(req.params.id);
  if (!tenant) return fail(res, 'Tenant not found', 404);

  tenant.isActive = !tenant.isActive;
  await tenant.save();

  await auditLog({
    action: 'admin.tenant_toggled',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { tenantId: tenant._id, isActive: tenant.isActive },
    message: `Admin ${tenant.isActive ? 'activated' : 'suspended'} tenant: ${tenant.slug}`,
  });

  return ok(res, { tenant }, `Tenant ${tenant.isActive ? 'activated' : 'suspended'}`);
});

export const deleteTenant = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findById(req.params.id);
  if (!tenant) return fail(res, 'Tenant not found', 404);

  // Soft delete
  tenant.isActive = false;
  tenant.deletedAt = new Date();
  await tenant.save();

  await auditLog({
    action: 'admin.tenant_deleted',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { tenantId: tenant._id, slug: tenant.slug },
    message: `Admin deleted tenant: ${tenant.slug}`,
  });

  return ok(res, null, 'Tenant deleted');
});

/* ═══════════════ USERS ═══════════════ */

export const listAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const [users, total] = await Promise.all([
    User.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-passwordHash')
      .lean(),
    User.countDocuments({}),
  ]);

  const enriched = users.map((u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    platformRole: u.platformRole,
    emailVerified: u.emailVerified,
    plan: u.plan,
    membershipsCount: (u.memberships || []).length,
    lastLoginAt: u.lastLoginAt,
    isActive: u.isActive,
    createdAt: u.createdAt,
  }));

  return ok(res, {
    users: enriched,
    count: enriched.length,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) return fail(res, 'User not found', 404);
  return ok(res, { user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { name, platformRole, plan } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 'User not found', 404);

  // Prevent removing master role from the only master
  if (platformRole && platformRole !== 'ascentiq_master' && user.platformRole === 'ascentiq_master') {
    const masterCount = await User.countDocuments({ platformRole: 'ascentiq_master', isActive: true });
    if (masterCount <= 1) return fail(res, 'Cannot demote the only master admin', 400);
  }

  if (name) user.name = name;
  if (platformRole) user.platformRole = platformRole;
  if (plan) user.plan = plan;
  user.updatedBy = req.user._id;
  await user.save();

  await auditLog({
    action: 'admin.user_updated',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { userId: user._id, changes: { name, platformRole, plan } },
    message: `Admin updated user: ${user.email}`,
  });

  return ok(res, { user: user.toPublicJSON() }, 'User updated');
});

export const toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 'User not found', 404);

  // Prevent suspending the only master
  if (user.platformRole === 'ascentiq_master' && user.isActive) {
    const activeMasters = await User.countDocuments({ platformRole: 'ascentiq_master', isActive: true });
    if (activeMasters <= 1) return fail(res, 'Cannot suspend the only active master admin', 400);
  }

  user.isActive = !user.isActive;
  user.updatedBy = req.user._id;
  await user.save();

  await auditLog({
    action: 'admin.user_toggled',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { userId: user._id, isActive: user.isActive },
    message: `Admin ${user.isActive ? 'activated' : 'suspended'} user: ${user.email}`,
  });

  return ok(res, { user: user.toPublicJSON() }, `User ${user.isActive ? 'activated' : 'suspended'}`);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 'User not found', 404);

  // Prevent deleting yourself
  if (user._id.toString() === req.user._id.toString()) {
    return fail(res, 'You cannot delete your own account', 400);
  }

  // Prevent deleting the last master
  if (user.platformRole === 'ascentiq_master') {
    const masterCount = await User.countDocuments({ platformRole: 'ascentiq_master', isActive: true });
    if (masterCount <= 1) return fail(res, 'Cannot delete the only master admin', 400);
  }

  await user.softDelete(req.user._id);

  await auditLog({
    action: 'admin.user_deleted',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { userId: user._id, email: user.email },
    message: `Admin deleted user: ${user.email}`,
  });

  return ok(res, null, 'User deleted');
});

/* ═══════════════ STATS ═══════════════ */

export const getPlatformStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    tenantCount,
    userCount,
    siteCount,
    productCount,
    publishedSitesCount,
    activeSubsCount,
    trialSubsCount,
    expiredSubsCount,
    recentUsersCount,
    recentTenantsCount,
  ] = await Promise.all([
    Tenant.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: true }),
    Site.countDocuments({ isActive: true }),
    Product.countDocuments({ isActive: true }),
    Site.countDocuments({ isActive: true, status: 'generated' }),
    Subscription.countDocuments({ status: 'active' }),
    Subscription.countDocuments({ status: 'trialing' }),
    Subscription.countDocuments({ status: 'expired' }),
    User.countDocuments({ isActive: true, createdAt: { $gte: sevenDaysAgo } }),
    Tenant.countDocuments({ isActive: true, createdAt: { $gte: sevenDaysAgo } }),
  ]);

  // Revenue (captured payments, last 30 days)
  const revenueAgg = await Payment.aggregate([
    { $match: { status: 'captured', createdAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  const totalRevenuePaise = revenueAgg[0]?.total || 0;
  const paymentCount = revenueAgg[0]?.count || 0;

  // Revenue by day (last 14 days for chart)
  const dailyRevenue = await Payment.aggregate([
    { $match: { status: 'captured', createdAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        amount: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Signups by day (last 14 days)
  const dailyUsers = await User.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Top products by subscription count
  const topProducts = await Subscription.aggregate([
    { $group: { _id: '$productSlug', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  // Recent activity (last 10 signups)
  const recentUsers = await User.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('name email platformRole createdAt avatar')
    .lean();

  // Recent payments
  const recentPayments = await Payment.find({ status: 'captured' })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('amount currency gatewayPaymentId createdAt userId')
    .lean();

  return ok(res, {
    counts: {
      tenants: tenantCount,
      users: userCount,
      sites: siteCount,
      products: productCount,
      publishedSites: publishedSitesCount,
    },
    subscriptions: {
      active: activeSubsCount,
      trialing: trialSubsCount,
      expired: expiredSubsCount,
      total: activeSubsCount + trialSubsCount + expiredSubsCount,
    },
    growth: {
      usersLast7Days: recentUsersCount,
      tenantsLast7Days: recentTenantsCount,
    },
    revenue: {
      totalLast30Days: totalRevenuePaise,
      paymentCount,
    },
    charts: {
      dailyRevenue,
      dailyUsers,
    },
    topProducts,
    recentUsers,
    recentPayments,
  });
});

// ═══ ADMIN CREATE TENANT ═══
export const createTenant = asyncHandler(async (req, res) => {
  const { name, slug, ownerId, plan = 'free' } = req.body;
  const existing = await Tenant.findOne({ slug });
  if (existing) return fail(res, 'Tenant slug already exists', 409);

  let owner = null;
  if (ownerId) {
    owner = await User.findById(ownerId);
    if (!owner) return fail(res, 'Owner user not found', 404);
  }

  const tenant = await Tenant.create({
    name, slug, ownerId: owner?._id || null, isActive: true,
  });

  if (owner) {
    await User.findByIdAndUpdate(owner._id, {
      $push: { memberships: { tenantId: tenant._id, role: 'tenant_admin' } },
    });
  }

  return created(res, tenant, 'Tenant created');
});

// ═══ ADMIN CREATE USER ═══
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, platformRole = 'user', tenantId, tenantRole = 'tenant_staff' } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return fail(res, 'Email already registered', 409);

  const passwordHash = await User.hashPassword(password);
  const memberships = tenantId ? [{ tenantId, role: tenantRole }] : [];

  const user = await User.create({
    name, email, passwordHash,
    platformRole,
    emailVerified: true,
    memberships,
  });

  return created(res, user.toPublicJSON(), 'User created');
});
