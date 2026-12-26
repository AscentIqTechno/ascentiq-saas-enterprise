import { Router } from 'express';
import { razorpayWebhook } from '../../controllers/core/paymentWebhookController.js';

const router = Router();

// Raw body captured globally via express.json verify → req.rawBody (see app.js)
router.post('/razorpay', razorpayWebhook);

export default router;
