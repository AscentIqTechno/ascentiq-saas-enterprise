import { Tenant } from '../models/core/Tenant.js';
import { TenantAppConfig } from '../models/core/TenantAppConfig.js';
import { fail } from '../utils/apiResponse.js';

const APP_SLUG = 'ascentiq-hrms';

export function requireHrmsActiveApp() {
  return async (req, res, next) => {
    try {
      const tenantId = req.hrmsUser?.tenantId || req.hrmsUser?.tenant?._id;
      if (!tenantId) return fail(res, 'No workspace in session', 401);

      const tenant = await Tenant.findById(tenantId);
      if (!tenant || !tenant.isActive)
        return fail(res, 'Workspace deactivated', 403, { code: 'WORKSPACE_DEACTIVATED' });

      const active = (tenant.activeApps || []).find(a => a.appSlug === APP_SLUG);
      if (!active)
        return fail(res, 'App not provisioned', 403, { code: 'APP_NOT_FOUND' });
      if (active.status !== 'active')
        return fail(res, 'App disabled', 403, { code: 'APP_DISABLED' });
      if (active.expiresAt && new Date(active.expiresAt) < new Date())
        return fail(res, 'Subscription expired', 402, { code: 'SUBSCRIPTION_EXPIRED' });

      const cfg = await TenantAppConfig.findOne({ tenantId: tenant._id, appSlug: APP_SLUG }).lean();
      if (cfg && cfg.isActive === false)
        return fail(res, 'App disabled', 403, { code: 'APP_DISABLED' });

      req.hrmsTenant = tenant;
      next();
    } catch (e) {
      return fail(res, 'Access check failed', 500);
    }
  };
}
