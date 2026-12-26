import { fail } from '../utils/apiResponse.js';
import { TenantAppConfig } from '../models/core/TenantAppConfig.js';

export function requireApp(appSlugOrNothing) {
  return async (req, res, next) => {
    const appSlug = appSlugOrNothing || req.params.appSlug;
    if (!appSlug) return fail(res, 'App slug missing', 400);
    if (!req.tenant) return fail(res, 'Tenant context required', 400);
    if (req.user?.isMaster?.()) return next();
    const active = (req.tenant.activeApps || []).find((a) => a.appSlug === appSlug && a.status === 'active');
    if (!active) return fail(res, `App "${appSlug}" is not active for this tenant`, 403, { code: 'APP_NOT_ACTIVE' });
    if (active.expiresAt && new Date(active.expiresAt) < new Date()) return fail(res, `Subscription for "${appSlug}" expired`, 402, { code: 'APP_EXPIRED' });
    const cfg = await TenantAppConfig.findOne({ tenantId: req.tenant._id, appSlug }).lean();
    if (cfg && cfg.isActive === false) return fail(res, `App "${appSlug}" is disabled`, 403, { code: 'APP_DISABLED' });
    req.appSlug = appSlug; req.tenantAppConfig = cfg || null; next();
  };
}
