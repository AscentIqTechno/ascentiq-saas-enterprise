import { Router } from 'express';
import { getPlatformSettings, updatePlatformSettings } from '../../controllers/core/admin/adminSettingController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { requireMaster } from '../../middleware/requireMaster.js';
import { settingsWriteLimiter } from '../../middleware/rateLimit.js';

const router = Router();
router.use(verifyAuth, requireMaster);

router.get('/',
  /* #swagger.tags = ['Admin Settings'] */
  /* #swagger.summary = 'Get platform settings' */
  getPlatformSettings
);

router.patch('/', settingsWriteLimiter,
  /* #swagger.tags = ['Admin Settings'] */
  /* #swagger.summary = 'Update platform settings (flags)' */
  updatePlatformSettings
);

export default router;
