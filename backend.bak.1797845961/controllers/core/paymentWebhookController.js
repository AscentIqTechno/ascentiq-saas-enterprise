import { razorpayGateway } from '../../services/payments/gateways/razorpay.js';
import { Payment } from '../../models/core/Payment.js';
import { ok, fail } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { logger } from '../../config/logger.js';

export const razorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  if (!signature) return fail(res, 'Missing signature', 400);

  // Razorpay signs the RAW body string — req.body is a Buffer if express.raw is used,
  // or an object if express.json ran first. Handle both:
  const rawBody = req.rawBody
    || (Buffer.isBuffer(req.body)
      ? req.body.toString('utf8')
      : (typeof req.body === 'string' ? req.body : JSON.stringify(req.body)));

  const valid = await razorpayGateway.verifyWebhookSignature({ body: rawBody, signature });
  if (!valid) return fail(res, 'Invalid webhook signature', 400);

  const parsed = Buffer.isBuffer(req.body) || typeof req.body === 'string'
    ? JSON.parse(rawBody)
    : req.body;
  const event = parsed?.event;
  const payload = parsed?.payload || {};

  if (event === 'payment.captured') {
    const p = payload.payment?.entity;
    if (p?.order_id) {
      const payment = await Payment.findOne({ gatewayOrderId: p.order_id });
      if (payment && payment.status !== 'captured') {
        payment.status = 'captured';
        payment.gatewayPaymentId = p.id;
        payment.method = p.method || payment.method;
        payment.raw = { ...payment.raw, webhookCaptured: p };
        await payment.save();
        logger.info(`[webhook] payment captured ${payment._id} (${p.id})`);
      }
    }
  } else if (event === 'payment.failed') {
    const p = payload.payment?.entity;
    if (p?.order_id) {
      const payment = await Payment.findOne({ gatewayOrderId: p.order_id });
      if (payment && payment.status === 'created') {
        payment.status = 'failed';
        payment.raw = { ...payment.raw, webhookFailed: p };
        await payment.save();
      }
    }
  }
  return ok(res, { received: true });
});
