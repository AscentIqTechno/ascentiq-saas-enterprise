import api, { unwrap } from './client.js';

export const paymentApi = {
  getRazorpayKey: () =>
    unwrap(api.get('/payments/key')),

  createOrder: ({ products = [], tenantId, dbMode = 'platform', dbUri = '' } = {}) =>
    unwrap(api.post('/payments/create-order', { products, tenantId, dbMode, dbUri })),

  verify: ({ orderId, paymentId, signature }) =>
    unwrap(api.post('/payments/verify', { orderId, paymentId, signature })),

  verifyPayment: ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) =>
    unwrap(api.post('/payments/verify', {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    })),

  myPayments: () =>
    unwrap(api.get('/payments/my')),
};
