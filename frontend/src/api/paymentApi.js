import api, { unwrap } from './client.js';

export const paymentApi = {
  getRazorpayKey: () =>
    unwrap(api.get('/payments/key')),

  createOrder: (products = []) =>
    unwrap(api.post('/payments/create-order', { products })),

  verify: ({ orderId, paymentId, signature }) =>
    unwrap(api.post('/payments/verify', { orderId, paymentId, signature })),

  myPayments: () =>
    unwrap(api.get('/payments/my')),
};
