import express from 'express';
import { previewInvite, acceptInvite } from '../../controllers/core/tenant/inviteController.js';

const router = express.Router();
router.get('/:token', previewInvite);
router.post('/:token/accept', acceptInvite);

export default router;
