import { Subscription } from '../../models/core/Subscription.js';
import { Tenant } from '../../models/core/Tenant.js';
import { Plan } from '../../models/core/Plan.js';
import { PlatformSetting } from '../../models/core/PlatformSetting.js';
import { Product } from '../../models/core/Product.js';
import { logger } from '../../config/logger.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export async function activateTenantApp(tenantId, appSlug, planSlug, subscriptionId, expiresAt = null) {
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) throw new Error('Tenant not found');
  const existing = tenant.activeApps?.find((a) => a.appSlug === appSlug);
  if (existing) {
    existing.status = 'active';
    existing.planSlug = planSlug || existing.planSlug;
    existing.subscriptionId = subscriptionId || existing.subscriptionId;
    existing.expiresAt = expiresAt;
  } else {
    tenant.activeApps = tenant.activeApps || [];
    tenant.activeApps.push({
      appSlug, status: 'active',
      planSlug: planSlug || null,
      subscriptionId: subscriptionId || null,
      activatedAt: new Date(),
      expiresAt,
    });
  }
  await tenant.save();

  return tenant;
}

export async function deactivateTenantApp(tenantId, appSlug) {
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) throw new Error('Tenant not found');
  tenant.activeApps = (tenant.activeApps || []).filter((a) => a.appSlug !== appSlug);
  await tenant.save();
  return tenant;
}

export async function tenantHasAppAccess(tenantId, appSlug) {
  const settings = await PlatformSetting.getGlobal();
  if (settings.freeMode) return true;
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) return false;
  const app = (tenant.activeApps || []).find((a) => a.appSlug === appSlug && a.status === 'active');
  if (!app) return false;
  if (app.expiresAt && new Date(app.expiresAt) < new Date()) return false;
  return true;
}

/**
 * Auto-start 14-day trial for a new user/tenant.
 * Activates all "available" products.
 */
export async function autoStartTrialForSignup({ userId, tenantId }) {
  const settings = await PlatformSetting.getGlobal();

  if (!settings.subscriptionsEnabled || settings.freeMode) {
    return { skipped: true, reason: settings.freeMode ? 'freeMode' : 'subscriptionsDisabled' };
  }

  // Guard: skip if tenant already has active/trialing subscriptions
  const existing = await Subscription.findOne({
    tenantId,
    status: { $in: ['active', 'trialing'] },
  });
  if (existing) {
    logger.info(`Auto-trial skipped: tenant ${tenantId} already has subscriptions`);
    return { skipped: true, reason: 'alreadyHasSubscriptions' };
  }

  const trialDays = settings.trialDays ?? 14;
  const now = new Date();
  const trialEnd = new Date(now.getTime() + trialDays * DAY_MS);

  const products = await Product.find({
    status: 'available',
    isActive: true,
    isPublic: true,
  });

  const subscriptions = [];
  for (const product of products) {
    const plan = await Plan.findOne({ productSlug: product.slug, isActive: true }).sort({ sortOrder: 1 });

    // Determine if the app is free (no plan or zero price)
    const isFree = !plan || (plan.price || 0) === 0;
    // Free apps: never expire (100 years). Paid apps: trial expires.
    const periodEnd = isFree
      ? new Date(now.getTime() + 36500 * DAY_MS)
      : trialEnd;

    const sub = await Subscription.create({
      userId, tenantId,
      planId: plan?._id || null,
      productSlug: product.slug,
      status: isFree ? 'active' : 'trialing',
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      trialStart: isFree ? null : now,
      trialEnd: isFree ? null : trialEnd,
      gateway: 'manual',
      priceSnapshot: plan
        ? { price: plan.price, currency: plan.currency, interval: plan.interval }
        : { price: 0, currency: 'INR', interval: 'month' },
    });

    subscriptions.push(sub);
    await activateTenantApp(
      tenantId,
      product.slug,
      plan?.slug,
      sub._id,
      isFree ? null : trialEnd
    );
  }

  logger.info(`Auto-trial: user=${userId} tenant=${tenantId} apps=${products.length} ends=${trialEnd}`);
  return { trialEnd, count: subscriptions.length };
}

export async function getTenantSubscription(tenantId) {
  return Subscription.find({ tenantId })
    .sort({ createdAt: -1 })
    .populate('planId', 'name slug price currency interval');
}

export async function expireOldTrials() {
  const now = new Date();
  const expired = await Subscription.find({ status: 'trialing', trialEnd: { $lt: now } });
  for (const sub of expired) {
    sub.status = 'expired';
    await sub.save();
    await deactivateTenantApp(sub.tenantId, sub.productSlug);
    logger.info(`Trial expired: tenant=${sub.tenantId} app=${sub.productSlug}`);
  }
  return expired.length;
}
