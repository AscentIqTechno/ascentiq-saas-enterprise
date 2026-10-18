import { Router } from 'express';
import {
  getMySubscriptions, getMyApps, activateApp, deactivateApp,
} from '../../controllers/core/subscription/subscriptionController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { resolveTenant } from '../../middleware/tenantResolver.js';
import { requireTenantRole } from '../../middleware/requireTenantRole.js';

const router = Router();
router.use(verifyAuth);

router.get('/current', getMySubscriptions);
router.get('/apps', getMyApps);
router.post('/apps/:appSlug', resolveTenant, requireTenantRole('tenant_admin'), activateApp);
router.delete('/apps/:appSlug', resolveTenant, requireTenantRole('tenant_admin'), deactivateApp);

export default router;
