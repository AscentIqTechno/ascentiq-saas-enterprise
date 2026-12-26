import { Tenant } from '../models/core/Tenant.js';
import { fail } from '../utils/apiResponse.js';
function extractTenantRef(req) {
  return req.params.tenantSlug || req.params.slug || req.headers['x-tenant-slug'] || req.headers['x-tenant-id'] || req.params.tenantId || req.query.tenantId || req.body?.tenantId || req.user?.activeTenantId || null;
}
export async function resolveTenant(req, res, next) {
  try {
    const ref = extractTenantRef(req);
    if (!ref) return fail(res, 'Tenant not specified', 400);
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(String(ref));
    const tenant = isObjectId ? await Tenant.findById(ref) : await Tenant.findOne({ slug: String(ref).toLowerCase().trim() });
    if (!tenant || !tenant.isActive) return fail(res, 'Tenant not found', 404);
    if (req.user) {
      const okAccess = (typeof req.user.isMaster === 'function' && req.user.isMaster()) || (typeof req.user.canAccessTenant === 'function' && req.user.canAccessTenant(tenant._id)) || String(req.user.tenantId) === String(tenant._id);
      if (!okAccess) return fail(res, 'No access to this tenant', 403);
    }
    const urlSlug = req.params.tenantSlug || req.params.slug;
    if (urlSlug && req.user?.activeTenantId) {
      const active = await Tenant.findById(req.user.activeTenantId).select('slug').lean();
      if (active && active.slug !== String(urlSlug).toLowerCase()) return fail(res, 'Workspace mismatch for current session', 403, { code: 'TENANT_MISMATCH' });
    }
    req.tenant = tenant; req.tenantSlug = tenant.slug; next();
  } catch { return fail(res, 'Invalid tenant', 400); }
}
export { extractTenantRef as extractTenantId };
