import { Router } from 'express';
import { createTenant, listMyTenants, getTenant, updateTenant, setActiveTenant } from '../../controllers/core/tenant/tenantController.js';
import { inviteStaff, listMembers, removeMember, resetMemberPassword, toggleMemberActive, listPendingInvitations, revokeInvitation } from '../../controllers/core/tenant/inviteController.js';
import { listAvailableApps, listTenantApps, activateApp, deactivateApp } from '../../controllers/core/tenant/appController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { resolveTenant } from '../../middleware/tenantResolver.js';
import { requireTenantRole } from '../../middleware/requireTenantRole.js';
import { validateBody } from '../../middleware/validate.js';
import { createTenantSchema, inviteStaffSchema, activateAppSchema } from '../../validators/core/tenant.validator.js';
import { Tenant } from '../../models/core/Tenant.js';
import { TenantAppConfig } from '../../models/core/TenantAppConfig.js';
import { App } from '../../models/core/App.js';
import { getAppMeta } from '../../config/appRegistry.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

router.get('/:slug/apps/:appSlug/branding', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug).toLowerCase().trim();
  const appSlug = String(req.params.appSlug).toLowerCase().trim();
  let tenant = await Tenant.findOne({ slug });
  let redirectedTo = null;
  if (!tenant) {
    tenant = await Tenant.findOne({ oldSlugs: slug });
    if (tenant) redirectedTo = tenant.slug;
  }
  if (!tenant) return res.status(404).json({ allowed: false, reason: 'WORKSPACE_NOT_FOUND' });
  if (!tenant.isActive) return res.status(403).json({ allowed: false, reason: 'WORKSPACE_DEACTIVATED', workspace: { name: tenant.name, slug: tenant.slug } });
  const activeApp = (tenant.activeApps || []).find(a => a.appSlug === appSlug);
  if (!activeApp) return res.status(403).json({ allowed: false, reason: 'APP_NOT_FOUND', workspace: { name: tenant.name, slug: tenant.slug } });
  if (activeApp.status !== 'active') return res.status(403).json({ allowed: false, reason: 'APP_DISABLED', workspace: { name: tenant.name, slug: tenant.slug } });
  if (activeApp.expiresAt && new Date(activeApp.expiresAt) < new Date()) return res.status(403).json({ allowed: false, reason: 'SUBSCRIPTION_EXPIRED', workspace: { name: tenant.name, slug: tenant.slug } });
  const cfg = await TenantAppConfig.findOne({ tenantId: tenant._id, appSlug }).lean();
  if (cfg && cfg.isActive === false) return res.status(403).json({ allowed: false, reason: 'APP_DISABLED', workspace: { name: tenant.name, slug: tenant.slug } });
  const appDoc = await App.findOne({ slug: appSlug }).lean();
  const meta = getAppMeta(appSlug) || {};
  const cfgTheme = cfg?.theme || {};
  return res.json({ allowed: true, redirectedTo, workspaceId: tenant._id, branding: {
    workspaceName: cfg?.publishConfig?.workspaceName || tenant.name,
    appName: cfg?.content?.appName || appDoc?.name || meta.name || appSlug,
    shortName: appDoc?.shortName || meta.shortName || appSlug,
    logoUrl: cfg?.publishConfig?.logoUrl || cfgTheme.logoUrl || tenant.branding?.logoUrl || null,
    primaryColor: cfgTheme.primaryColor || tenant.branding?.primaryColor || appDoc?.color || meta.color || '#22C79A',
    font: cfgTheme.font || tenant.branding?.font || 'Inter',
    mode: cfgTheme.mode || 'auto',
    isCustomBranding: Boolean(cfgTheme.primaryColor || cfgTheme.logoUrl),
  }});
}));

router.use(verifyAuth);

router.get('/apps/available',
  /* #swagger.tags = ['Apps'] */
  /* #swagger.summary = 'List all available apps' */
  listAvailableApps
);

router.get('/',
  /* #swagger.tags = ['Tenants'] */
  /* #swagger.summary = 'List my tenants' */
  listMyTenants
);

router.post('/',
  /* #swagger.tags = ['Tenants'] */
  /* #swagger.summary = 'Create a new tenant' */
  validateBody(createTenantSchema), createTenant
);

router.post('/switch',
  /* #swagger.tags = ['Tenants'] */
  /* #swagger.summary = 'Switch active tenant' */
  setActiveTenant
);

router.get('/current',
  /* #swagger.tags = ['Tenants'] */
  /* #swagger.summary = 'Get current tenant (requires X-Tenant-Id)' */
  resolveTenant, getTenant
);

router.patch('/current',
  /* #swagger.tags = ['Tenants'] */
  /* #swagger.summary = 'Update current tenant' */
  resolveTenant, requireTenantRole('tenant_admin'), updateTenant
);

router.get('/current/apps',
  /* #swagger.tags = ['Apps'] */
  /* #swagger.summary = 'List apps active for tenant' */
  resolveTenant, listTenantApps
);

router.post('/current/apps',
  /* #swagger.tags = ['Apps'] */
  /* #swagger.summary = 'Activate an app for tenant' */
  resolveTenant, requireTenantRole('tenant_admin'), validateBody(activateAppSchema), activateApp
);

router.delete('/current/apps/:appSlug',
  /* #swagger.tags = ['Apps'] */
  /* #swagger.summary = 'Deactivate an app' */
  resolveTenant, requireTenantRole('tenant_admin'), deactivateApp
);

router.get('/current/members',
  /* #swagger.tags = ['Members'] */
  /* #swagger.summary = 'List tenant members' */
  resolveTenant, listMembers
);

router.post('/current/members',
  /* #swagger.tags = ['Members'] */
  /* #swagger.summary = 'Invite a staff member' */
  resolveTenant, requireTenantRole('tenant_admin'), validateBody(inviteStaffSchema), inviteStaff
);

router.delete('/current/members/:userId',
  /* #swagger.tags = ['Members'] */
  /* #swagger.summary = 'Remove a member' */
  resolveTenant, requireTenantRole('tenant_admin'), removeMember
);

router.post('/current/members/:userId/reset-password',
  resolveTenant, requireTenantRole('tenant_admin'), resetMemberPassword
);

router.patch('/current/members/:userId/active',
  resolveTenant, requireTenantRole('tenant_admin'), toggleMemberActive
);

router.get('/current/invitations',
  resolveTenant, requireTenantRole('tenant_admin'), listPendingInvitations
);

router.delete('/current/invitations/:id',
  resolveTenant, requireTenantRole('tenant_admin'), revokeInvitation
);

export default router;
