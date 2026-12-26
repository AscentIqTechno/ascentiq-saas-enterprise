import { Router } from 'express';

import {
  listTemplates,
  createSite, listSites, getSite, updateSite, updateTheme, deleteSite, listVersions,
  generate, downloadVersion,
  previewHtml,
  generateFromPrompt,
  editWithAI,
  getContent,
  updateContent,
} from '../../../controllers/apps/builder/index.js';

import { verifyAuth } from '../../../middleware/auth.js';
import { resolveTenant } from '../../../middleware/tenantResolver.js';
import { requireTenantRole } from '../../../middleware/requireTenantRole.js';
import { requireApp } from '../../../middleware/requireApp.js';
import { validateBody } from '../../../middleware/validate.js';
import {
  createSiteSchema,
  updateSiteSchema,
  updateThemeSchema,
  generateSchema,
} from '../../../validators/apps/builder.validator.js';
import { APP_SLUGS } from '../../../config/constants.js';

const router = Router();

router.get('/templates', verifyAuth, listTemplates);

router.use(verifyAuth, resolveTenant, requireApp(APP_SLUGS.BUILDER));

router.post('/ai/generate', generateFromPrompt);
router.post('/sites/:id/ai-edit', editWithAI);

// Content editor
router.get('/sites/:id/content', getContent);
router.patch('/sites/:id/content', updateContent);

router.get('/sites', listSites);
router.post('/sites', requireTenantRole('tenant_admin', 'tenant_staff'), validateBody(createSiteSchema), createSite);

router.get('/sites/:id', getSite);
router.patch('/sites/:id', validateBody(updateSiteSchema), updateSite);
router.patch('/sites/:id/theme', validateBody(updateThemeSchema), updateTheme);
router.delete('/sites/:id', requireTenantRole('tenant_admin'), deleteSite);

router.get('/sites/:id/versions', listVersions);
router.post('/sites/:id/generate', validateBody(generateSchema), generate);
router.get('/sites/:id/versions/:version/download', downloadVersion);
router.get('/sites/:id/preview', previewHtml);

export default router;
