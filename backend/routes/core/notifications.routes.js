import { Router } from "express";
import { verifyAuth } from '../../middleware/auth.js';
import { sendNotification, listForUser, markNotificationRead } from "../../controllers/core/admin/notificationController.js";
const router = Router();
router.use(verifyAuth);
router.get("/", listForUser);
router.post("/send", sendNotification);
router.post("/:id/read", markNotificationRead);
export default router;
