import { Tenant } from '../models/core/Tenant.js';
import { fail } from '../utils/apiResponse.js';

function extractTenantId(req) {
  return (
    req.headers['x-tenant-id'] ||
    req.params.tenantId ||
    req.query.tenantId ||
    req.body?.tenantId ||
    req.user?.activeTenantId ||
    null
  );
}

export async function resolveTenant(req, res, next) {
  try {
    const tenantId = extractTenantId(req);
    if (!tenantId) return fail(res, 'Tenant not specified', 400);

    const tenant = await Tenant.findById(tenantId);
    if (!tenant || !tenant.isActive) return fail(res, 'Tenant not found', 404);

    if (req.user) {
      const ok = req.user.isMaster() || req.user.canAccessTenant(tenant._id);
      if (!ok) return fail(res, 'No access to this tenant', 403);
    }

    req.tenant = tenant;
    next();
  } catch {
    return fail(res, 'Invalid tenant', 400);
  }
}

export { extractTenantId };
