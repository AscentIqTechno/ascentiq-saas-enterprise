import { Router } from 'express';
import {
  uploadAvatar,
  deleteAvatar,
  uploadTenantLogo,
} from '../../controllers/core/upload/uploadController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { resolveTenant } from '../../middleware/tenantResolver.js';
import { requireTenantRole } from '../../middleware/requireTenantRole.js';
import { uploadSingle } from '../../middleware/upload.js';

const router = Router();
router.use(verifyAuth);

router.post('/avatar', uploadSingle('file', 3), uploadAvatar);
router.delete('/avatar', deleteAvatar);
router.post('/logo', resolveTenant, requireTenantRole('tenant_admin'), uploadSingle('file', 3), uploadTenantLogo);

export default router;
