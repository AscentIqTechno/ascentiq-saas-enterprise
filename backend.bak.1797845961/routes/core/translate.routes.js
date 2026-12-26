import { Router } from 'express';
import { verifyAuth } from '../../middleware/auth.js';
import { resolveTenant } from '../../middleware/tenantResolver.js';
import { translate, translateAll } from '../../controllers/core/translate/translateController.js';

const router = Router();

router.use(verifyAuth, resolveTenant);

router.post('/', translate);
router.post('/all', translateAll);

export default router;
