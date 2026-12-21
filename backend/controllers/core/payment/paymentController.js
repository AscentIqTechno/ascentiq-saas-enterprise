import { asyncHandler } from '../../../utils/asyncHandler.js';
import { getSettings } from '../../../services/platform/index.js';
import { ok, created, fail } from '../../../utils/apiResponse.js';
import {
  createSubscriptionOrder,
  verifyAndActivate,
  listPayments,
} from '../../../services/payments/paymentService.js';

export const createOrder = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  const products = req.body.products || [];
  const result = await createSubscriptionOrder({ tenantId, userId: req.user._id, products, dbMode: req.body.dbMode || 'platform', dbUri: req.body.dbUri || '' });
  return created(res, {
    ...result,
    key: result.keyId,
    order: {
      id: result.orderId,
      amount: result.amount,
      currency: result.currency,
    },
  }, 'Order created');
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, paymentId, signature } = req.body;
  if (!orderId || !paymentId || !signature) return fail(res, 'Missing params', 400);
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  const result = await verifyAndActivate({ orderId, paymentId, signature, tenantId, userId: req.user._id });
  return ok(res, result, 'Payment verified');
});

export const getMyPayments = asyncHandler(async (req, res) => {
  const tenantId = req.tenant?._id || req.user.activeTenantId;
  const payments = await listPayments({ tenantId, userId: req.user._id });
  return ok(res, { payments });
});

export const getRazorpayKey = asyncHandler(async (_req, res) => {
  const settings = await getSettings({ useCache: false });
  return ok(res, { keyId: settings?.payments?.apiKey || null });
});
