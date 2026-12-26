import { Router } from 'express';
import { listNotifications, broadcastNotification } from '../../controllers/core/admin/notificationController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { requireMaster } from '../../middleware/requireMaster.js';
import { settingsWriteLimiter } from '../../middleware/rateLimit.js';

const router = Router();
router.use(verifyAuth, requireMaster);
router.get('/history',
  /* #swagger.tags = ['Admin Notifications'] */
  /* #swagger.summary = 'List broadcast history' */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  listNotifications
);
router.post('/broadcast', settingsWriteLimiter,
  /* #swagger.tags = ['Admin Notifications'] */
  /* #swagger.summary = 'Broadcast a notification' */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  broadcastNotification
);
export default router;
