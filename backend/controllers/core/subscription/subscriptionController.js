import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import {
  getTenantSubscription,
  activateTenantApp,
  deactivateTenantApp,
  autoStartTrialForSignup,
  expireOldTrials,
} from '../../../services/subscription/subscriptionService.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { Product } from '../../../models/core/Product.js';
import { Subscription } from '../../../models/core/Subscription.js';

export const getMySubscriptions = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  const subs = await getTenantSubscription(tenantId);
  return ok(res, subs);
});

export const getMyApps = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  let tenant = await Tenant.findById(tenantId);
  if (!tenant) return fail(res, 'Tenant not found', 404);

  // Self-heal: if tenant has no active/trialing apps yet, auto-start free trial for all available products
  const hasAnyApp = (tenant.activeApps || []).some((a) => a.status === 'active' || a.status === 'trialing');
  if (!hasAnyApp) {
    try {
      const { Subscription } = await import('../../../models/core/Subscription.js');
      const existingSub = await Subscription.findOne({
        tenantId, status: { $in: ['active', 'trialing'] },
      });
      if (!existingSub) {
        await autoStartTrialForSignup({ userId: req.user?._id, tenantId });
        tenant = await Tenant.findById(tenantId);
      }
    } catch (e) { /* ignore */ }
  }

  // Expire any trials that ended (on-read, cheap)
  try {
    const now = new Date();
    const { Subscription } = await import('../../../models/core/Subscription.js');
    const expiredSubs = await Subscription.find({ tenantId, status: 'trialing', trialEnd: { $lt: now } });
    for (const es of expiredSubs) {
      es.status = 'expired';
      await es.save();
      await deactivateTenantApp(es.tenantId, es.productSlug);
    }
    if (expiredSubs.length) tenant = await Tenant.findById(tenantId);
  } catch (e) { /* ignore */ }

  // All active public products + merged status from activeApps/subscriptions
  const products = await Product.find({ status: 'available', isActive: true, isPublic: true }).lean();
  const subs = await Subscription.find({ tenantId }).lean();

  const enriched = products.map((p) => {
    const slug = p.slug || p.appSlug;
    const activeApp = (tenant.activeApps || []).find((a) => a.appSlug === slug);
    const sub = subs.find((x) => x.productSlug === slug);
    const now = new Date();

    let status = 'inactive';
    let expiresAt = null;

    if (sub && sub.status === 'active') {
      status = 'active';
      expiresAt = sub.currentPeriodEnd || activeApp?.expiresAt || null;
    } else if (sub && sub.status === 'trialing') {
      const end = sub.trialEnd || sub.currentPeriodEnd;
      if (end && new Date(end) < now) {
        status = 'expired';
      } else {
        status = 'trialing';
      }
      expiresAt = end || null;
    } else if (activeApp) {
      if (activeApp.expiresAt && new Date(activeApp.expiresAt) < now) {
        status = 'expired';
      } else {
        status = activeApp.status === 'active' ? 'active' : 'trialing';
      }
      expiresAt = activeApp.expiresAt || null;
    } else if (sub && sub.status === 'expired') {
      status = 'expired';
      expiresAt = sub.currentPeriodEnd || null;
    }

    return {
      appSlug: slug,
      status,
      planSlug: activeApp?.planSlug || sub?.planId?.slug || null,
      activatedAt: activeApp?.activatedAt || sub?.currentPeriodStart || null,
      expiresAt,
      trialEnd: sub?.trialEnd || null,
      product: {
        name: p.name,
        shortName: p.shortName,
        tagline: p.tagline,
        description: p.description,
        icon: p.icon,
        color: p.color,
        category: p.category,
        badge: p.badge,
        features: p.features,
        translations: p.translations,
      },
    };
  });

  return ok(res, { apps: enriched });
});

export const activateApp = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  const { appSlug } = req.params;
  const { planSlug } = req.body;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  const tenant = await activateTenantApp(tenantId, appSlug, planSlug, null, null);
  return ok(res, { activeApps: tenant.activeApps }, 'App activated');
});

export const deactivateApp = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  const { appSlug } = req.params;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  const tenant = await deactivateTenantApp(tenantId, appSlug);
  return ok(res, { activeApps: tenant.activeApps }, 'App deactivated');
});
