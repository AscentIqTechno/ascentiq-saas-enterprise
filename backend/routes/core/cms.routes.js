import { Router } from 'express';
import {
  listContent, getDraft, updateDraft, publish, listRevisions, revertToVersion,
} from '../../controllers/core/cms/contentController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { requireMaster } from '../../middleware/requireMaster.js';
import { validateBody } from '../../middleware/validate.js';
import { updateDraftSchema, publishSchema, revertSchema } from '../../validators/core/content.validator.js';

const router = Router();
router.use(verifyAuth, requireMaster);

router.get('/',
  /* #swagger.tags = ['CMS'] */
  /* #swagger.summary = 'List all content pages' */
  listContent
);

router.get('/:key',
  /* #swagger.tags = ['CMS'] */
  /* #swagger.summary = 'Get page draft + published' */
  getDraft
);

router.patch('/:key',
  /* #swagger.tags = ['CMS'] */
  /* #swagger.summary = 'Update draft' */
  validateBody(updateDraftSchema), updateDraft
);

router.post('/:key/publish',
  /* #swagger.tags = ['CMS'] */
  /* #swagger.summary = 'Publish draft' */
  validateBody(publishSchema), publish
);

router.get('/:key/revisions',
  /* #swagger.tags = ['CMS'] */
  /* #swagger.summary = 'List revisions' */
  listRevisions
);

router.post('/:key/revert',
  /* #swagger.tags = ['CMS'] */
  /* #swagger.summary = 'Revert to previous version' */
  validateBody(revertSchema), revertToVersion
);

export default router;
