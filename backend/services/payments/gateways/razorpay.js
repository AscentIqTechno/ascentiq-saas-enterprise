import Razorpay from 'razorpay';
import crypto from 'crypto';
import { env } from '../../../config/env.js';
import { logger } from '../../../config/logger.js';

let client = null;

function getClient() {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    throw new Error('Razorpay keys missing in .env');
  }
  if (!client) {
    client = new Razorpay({
      key_id: env.razorpay.keyId,
      key_secret: env.razorpay.keySecret,
    });
  }
  return client;
}

export async function createOrder({ amount, currency = 'INR', receipt, notes = {} }) {
  const rzp = getClient();
  const order = await rzp.orders.create({
    amount: Math.round(amount),  // amount already in paise
    currency,
    receipt: receipt || `rcpt_${Date.now()}`,
    notes,
  });
  logger.info(`Razorpay order: ${order.id} (₹${amount})`);
  return order;
}

export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(body)
    .digest('hex');
  return expected === signature;
}

export function verifyWebhookSignature({ body, signature }) {
  if (!env.razorpay.webhookSecret) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(JSON.stringify(body))
    .digest('hex');
  return expected === signature;
}

export async function fetchPayment(paymentId) {
  return getClient().payments.fetch(paymentId);
}

export async function refundPayment(paymentId, amount) {
  return getClient().payments.refund(paymentId, {
    amount: amount ? Math.round(amount) : undefined,  // amount already in paise
  });
}

export const razorpayGateway = {
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  fetchPayment,
  refundPayment,
};
