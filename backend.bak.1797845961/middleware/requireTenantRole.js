import { fail } from '../utils/apiResponse.js';

export function requireTenantRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, 'Authentication required', 401);
    if (!req.tenant) return fail(res, 'Tenant context required', 400);

    if (req.user.isMaster()) return next();

    const role = req.user.getTenantRole(req.tenant._id);
    const isOwner = req.tenant.ownerId.toString() === req.user._id.toString();

    if (isOwner && allowedRoles.includes('tenant_admin')) return next();
    if (role && allowedRoles.includes(role)) return next();

    return fail(res, 'Insufficient tenant permissions', 403);
  };
}
