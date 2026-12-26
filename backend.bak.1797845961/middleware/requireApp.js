import { fail } from '../utils/apiResponse.js';
import { appExists } from '../config/appRegistry.js';

export function requireApp(appSlug) {
  return (req, res, next) => {
    if (!appExists(appSlug)) {
      return fail(res, `Unknown app: ${appSlug}`, 500);
    }
    if (!req.tenant) return fail(res, 'Tenant context required', 400);

    if (req.user?.isMaster?.()) return next();

    if (!req.tenant.hasApp(appSlug)) {
      return fail(res, `App "${appSlug}" is not active for this tenant`, 403);
    }

    req.appSlug = appSlug;
    next();
  };
}
