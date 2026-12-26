import { Router } from 'express';
import { createTenant, listMyTenants, getTenant, updateTenant, setActiveTenant } from '../../controllers/core/tenant/tenantController.js';
import { inviteStaff, listMembers, removeMember, resetMemberPassword, toggleMemberActive, listPendingInvitations, revokeInvitation } from '../../controllers/core/tenant/inviteController.js';
import { listAvailableApps, listTenantApps, activateApp, deactivateApp } from '../../controllers/core/tenant/appController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { resolveTenant } from '../../middleware/tenantResolver.js';
import { requireTenantRole } from '../../middleware/requireTenantRole.js';
import { validateBody } from '../../middleware/validate.js';
import { createTenantSchema, inviteStaffSchema, activateAppSchema } from '../../validators/core/tenant.validator.js';

const router = Router();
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
