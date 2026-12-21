import Razorpay from 'razorpay';
import crypto from 'crypto';
import { logger } from '../../../config/logger.js';
import { getSettings } from '../../platform/index.js';
import { decryptSecret } from '../../../utils/secretCrypto.js';

let client = null;
let clientKeyId = null;

const NOT_CONFIGURED = 'Payment gateway not configured — set Razorpay keys in Admin → Settings → Payment Gateway';

async function resolveKeys() {
  let s = {};
  try { s = await getSettings({ useCache: false }); } catch { /* fall through to error */ }
  const p = s?.payments || {};

  if (p.provider && p.provider !== 'razorpay') {
    throw new Error('Unsupported payment provider: ' + p.provider);
  }
  if (!p.apiKey || !p.secret) {
    throw Object.assign(new Error(NOT_CONFIGURED), { statusCode: 400 });
  }
  const keyId = p.apiKey;
  const keySecret = decryptSecret(p.secret);
  const webhookSecret = p.webhookSecret ? decryptSecret(p.webhookSecret) : '';
  return { keyId, keySecret, webhookSecret };
}

async function getClient() {
  const { keyId, keySecret } = await resolveKeys();
  if (!client || clientKeyId !== keyId) {
    client = new Razorpay({ key_id: keyId, key_secret: keySecret });
    clientKeyId = keyId;
  }
  return client;
}

export async function createOrder({ amount, currency = 'INR', receipt, notes = {} }) {
  const rzp = await getClient();
  const order = await rzp.orders.create({
    amount: Math.round(amount),
    currency,
    receipt: receipt || 'rcpt_' + Date.now(),
    notes,
  });
  logger.info('Razorpay order: ' + order.id + ' (₹' + amount + ')');
  return order;
}

export async function verifyPaymentSignature({ orderId, paymentId, signature }) {
  const { keySecret } = await resolveKeys();
  const body = orderId + '|' + paymentId;
  const expected = crypto.createHmac('sha256', keySecret).update(body).digest('hex');
  return expected === signature;
}

export async function verifyWebhookSignature({ body, signature }) {
  const { webhookSecret } = await resolveKeys();
  if (!webhookSecret) return false;
  const expected = crypto.createHmac('sha256', webhookSecret)
    .update(typeof body === 'string' ? body : JSON.stringify(body))
    .digest('hex');
  return expected === signature;
}

export async function fetchPayment(paymentId) {
  return (await getClient()).payments.fetch(paymentId);
}

export async function refundPayment(paymentId, amount) {
  return (await getClient()).payments.refund(paymentId, {
    amount: amount ? Math.round(amount) : undefined,
  });
}

export const razorpayGateway = {
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  fetchPayment,
  refundPayment,
};
