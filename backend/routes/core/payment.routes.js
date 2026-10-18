import { Router } from 'express';
import {
  createOrder, verifyPayment, getMyPayments, getRazorpayKey,
} from '../../controllers/core/payment/paymentController.js';
import { verifyAuth } from '../../middleware/auth.js';

const router = Router();
router.use(verifyAuth);

router.get('/key', getRazorpayKey);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/my', getMyPayments);

export default router;
