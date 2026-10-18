import { Router } from 'express';
import { getPublicConfig } from '../../controllers/core/publicConfigController.js';
import { previewHtmlPublic } from '../../controllers/apps/builder/previewController.js';

const router = Router();

router.get('/config',
  /* #swagger.tags = ['Public'] */
  getPublicConfig
);

// Public site preview (no auth — for iframe embedding)
router.get('/preview/:slug',
  /* #swagger.tags = ['Public'] */
  previewHtmlPublic
);

export default router;
