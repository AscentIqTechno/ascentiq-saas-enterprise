import { Tenant } from '../../../models/core/Tenant.js';
import { User } from '../../../models/core/User.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { toSlug, uniqueSlug } from '../../../utils/slug.js';
import { AUDIT_ACTIONS, TENANT_ROLES } from '../../../config/constants.js';

export const createTenant = asyncHandler(async (req, res) => {
  const { name, slug: customSlug } = req.body;

  const slug = customSlug
    ? await uniqueSlug(customSlug, async (s) => !!(await Tenant.findOne({ slug: s })))
    : await uniqueSlug(name, async (s) => !!(await Tenant.findOne({ slug: s })));

  const tenant = await Tenant.create({
    name,
    slug,
    ownerId: req.user._id,
  });

  req.user.memberships.push({ tenantId: tenant._id, role: TENANT_ROLES.ADMIN });
  if (!req.user.activeTenantId) req.user.activeTenantId = tenant._id;
  await req.user.save();

  await auditLog({
    action: AUDIT_ACTIONS.TENANT_CREATED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: tenant._id,
    req,
    message: `Tenant created: ${tenant.name}`,
  });

  return ok(res, { tenant }, 'Tenant created', 201);
});

export const listMyTenants = asyncHandler(async (req, res) => {
  const tenantIds = req.user.memberships.map((m) => m.tenantId);
  const tenants = await Tenant.find({ _id: { $in: tenantIds } }).sort({ createdAt: -1 });
  return ok(res, { tenants, count: tenants.length });
});

export const getTenant = asyncHandler(async (req, res) => {
  return ok(res, { tenant: req.tenant });
});

export const updateTenant = asyncHandler(async (req, res) => {
  const allowed = ['name'];
  for (const k of allowed) if (k in req.body) req.tenant[k] = req.body[k];

  // Sync slug from name when name changes (slugify + uniqueness)
  if (typeof req.body.name === 'string' && req.body.name.trim()) {
    const base = req.body.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'workspace';

    if (base !== req.tenant.slug) {
      let candidate = base;
      let n = 1;
      while (await Tenant.findOne({ slug: candidate, _id: { $ne: req.tenant._id } })) {
        candidate = `${base}-${++n}`;
        if (n > 50) break;
      }
      const prev = req.tenant.slug;
      if (prev && prev !== candidate) {
        req.tenant.oldSlugs = Array.from(new Set([...(req.tenant.oldSlugs || []), prev]));
      }
      req.tenant.slug = candidate;
    }
  }

  if (req.body.branding) {
    req.tenant.branding = {
      ...req.tenant.branding.toObject?.() ?? req.tenant.branding,
      ...req.body.branding,
    };
  }

  await req.tenant.save();

  await auditLog({
    action: AUDIT_ACTIONS.TENANT_UPDATED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    req,
    changes: req.body,
    message: 'Tenant updated',
  });

  return ok(res, { tenant: req.tenant }, 'Tenant updated');
});

export const setActiveTenant = asyncHandler(async (req, res) => {
  const { tenantId } = req.body;

  if (!req.user.canAccessTenant(tenantId)) {
    return fail(res, 'No access to this tenant', 403);
  }

  req.user.activeTenantId = tenantId;
  await req.user.save();

  return ok(res, { activeTenantId: tenantId }, 'Active tenant switched');
});
