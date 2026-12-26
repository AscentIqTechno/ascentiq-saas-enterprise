import { razorpayGateway } from './gateways/razorpay.js';
import { getSettings } from '../platform/index.js';
import { Payment } from '../../models/core/Payment.js';
import { Subscription } from '../../models/core/Subscription.js';
import { Tenant } from '../../models/core/Tenant.js';
import { Plan } from '../../models/core/Plan.js';
import { Product } from '../../models/core/Product.js';
import { activateTenantApp } from '../subscription/subscriptionService.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { encryptSecret } from '../../utils/secretCrypto.js';
import mongoose from 'mongoose';
import { provisionTenantDb } from '../tenant/tenantProvision.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export async function createSubscriptionOrder({ tenantId, userId, products = [], dbMode = 'platform', dbUri = '' }) {
  if (!products.length) throw Object.assign(new Error('At least one product required'), { statusCode: 400 });

  let totalAmount = 0;
  const lineItems = [];

  for (const item of products) {
    const product = await Product.findOne({ slug: item.productSlug });
    if (!product) continue;
    const plan = item.planSlug
      ? await Plan.findOne({ slug: item.planSlug })
      : await Plan.findOne({ productSlug: item.productSlug, isActive: true }).sort({ sortOrder: 1 });
    if (!plan) continue;

    totalAmount += plan.price;
    lineItems.push({
      productSlug: item.productSlug,
      planSlug: plan.slug,
      planId: plan._id,
      amount: plan.price,
      currency: plan.currency,
      interval: plan.interval,
    });
  }

  if (!lineItems.length || totalAmount <= 0) {
    throw Object.assign(new Error('No valid products/plans'), { statusCode: 400 });
  }

  const order = await razorpayGateway.createOrder({
    amount: totalAmount,
    currency: lineItems[0].currency,
    receipt: `sub_${tenantId}_${Date.now()}`,
    notes: { tenantId: String(tenantId), userId: String(userId), productCount: lineItems.length, dbMode },
  });

  const payment = await Payment.create({
    userId, tenantId,
    amount: totalAmount,
    currency: lineItems[0].currency,
    gateway: 'razorpay',
    gatewayOrderId: order.id,
    status: 'created',
    description: `Subscription for ${lineItems.length} app(s)`,
    raw: { order, lineItems, dbMode, dbUri },
  });

  return {
    orderId: order.id,
    amount: totalAmount,
    currency: lineItems[0].currency,
    keyId: (await getSettings({ useCache: false }))?.payments?.apiKey,
    paymentId: payment._id,
    lineItems,
  };
}

export async function verifyAndActivate({ orderId, paymentId, signature, tenantId, userId }) {
  const payment = await Payment.findOne({ gatewayOrderId: orderId });
  if (!payment) throw Object.assign(new Error('Payment record not found'), { statusCode: 404 });
  if (payment.status === 'captured') return { alreadyCaptured: true, payment };

  const valid = await razorpayGateway.verifyPaymentSignature({ orderId, paymentId, signature });
  if (!valid) {
    payment.status = 'failed';
    await payment.save();
    throw Object.assign(new Error('Invalid payment signature'), { statusCode: 400 });
  }

  const rzpPayment = await razorpayGateway.fetchPayment(paymentId);

  payment.gatewayPaymentId = paymentId;
  payment.status = 'captured';
  payment.method = rzpPayment.method || 'unknown';
  payment.raw = { ...payment.raw, rzpPayment };
  await payment.save();

  const lineItems = payment.raw?.lineItems || [];
  const now = new Date();
  const tenant = await Tenant.findById(tenantId || payment.tenantId);
  if (!tenant) throw new Error('Tenant not found');

  const chosenMode = payment.raw?.dbMode || 'platform';
  const chosenUri = payment.raw?.dbUri || '';
  if (chosenMode === 'byodb') {
    if (!chosenUri) throw Object.assign(new Error('BYODB selected but no database URI provided'), { statusCode: 400 });
    const testConn = await mongoose.createConnection(chosenUri, { serverSelectionTimeoutMS: 10000 }).asPromise();
    await testConn.close();
    tenant.dbMode = 'byodb';
    tenant.dbUriEnc = encryptSecret(chosenUri);
    tenant.dbName = (chosenUri.match(/\/([^/?]+)(\?|$)/) || [])[1] || '';
  } else {
    tenant.dbMode = 'platform';
  }
  tenant.dbStatus = 'ready';
  await tenant.save();
  await provisionTenantDb(tenant._id);
  if (payment.raw && payment.raw.dbUri) {
    payment.raw.dbUri = '';
    await payment.save();
  }

  const subscriptions = [];
  for (const item of lineItems) {
    const plan = await Plan.findById(item.planId);
    const intervalDays = plan?.interval === 'year' ? 365 : 30;
    const periodEnd = new Date(now.getTime() + intervalDays * DAY_MS);

    await Subscription.updateMany(
      { tenantId: tenant._id, productSlug: item.productSlug, status: 'trialing' },
      { $set: { status: 'expired' } }
    );

    const sub = await Subscription.create({
      userId: userId || payment.userId,
      tenantId: tenant._id,
      planId: item.planId,
      productSlug: item.productSlug,
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      gateway: 'razorpay',
      priceSnapshot: { price: item.amount, currency: item.currency, interval: item.interval },
    });

    subscriptions.push(sub);
    await activateTenantApp(tenant._id, item.productSlug, item.planSlug, sub._id, periodEnd);
  }

  logger.info(`Payment captured: ${paymentId} → ${subscriptions.length} subs`);
  return { payment, subscriptions, success: true };
}

export async function listPayments({ tenantId, userId, limit = 50 } = {}) {
  const filter = {};
  if (tenantId) filter.tenantId = tenantId;
  if (userId) filter.userId = userId;
  return Payment.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
}
