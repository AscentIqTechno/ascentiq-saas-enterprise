import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import {
  getTenantSubscription,
  activateTenantApp,
  deactivateTenantApp,
} from '../../../services/subscription/subscriptionService.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { Product } from '../../../models/core/Product.js';

export const getMySubscriptions = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  const subs = await getTenantSubscription(tenantId);
  return ok(res, subs);
});

export const getMyApps = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) return fail(res, 'Tenant not found', 404);

  const enriched = await Promise.all(
    (tenant.activeApps || []).map(async (a) => {
      const product = await Product.findOne({ slug: a.appSlug });
      return {
        appSlug: a.appSlug,
        status: a.status,
        planSlug: a.planSlug,
        activatedAt: a.activatedAt,
        expiresAt: a.expiresAt,
        product: product
          ? { name: product.name, shortName: product.shortName, icon: product.icon, color: product.color, category: product.category }
          : null,
      };
    })
  );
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
