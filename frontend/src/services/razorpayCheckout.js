/**
 * Loads Razorpay checkout script lazily and opens the payment modal.
 */

let scriptPromise = null;

function loadRazorpayScript() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) resolve(window.Razorpay);
      else reject(new Error('Razorpay failed to load'));
    };
    script.onerror = () => reject(new Error('Razorpay script error'));
    document.body.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Open Razorpay checkout and return a promise that resolves with
 * the payment response on success, or rejects on dismissal.
 *
 * @param {Object} opts
 * @param {string} opts.keyId         - Razorpay key (test or live)
 * @param {string} opts.orderId       - Order ID from /payments/create-order
 * @param {number} opts.amount        - Amount in RUPEES (will be x100)
 * @param {string} opts.currency      - 'INR' etc
 * @param {string} opts.name          - Merchant name
 * @param {string} opts.description   - Description
 * @param {Object} opts.prefill       - { name, email, contact }
 */
export async function openRazorpayCheckout({
  keyId,
  orderId,
  amount,
  currency = 'INR',
  name = 'AscentIQ',
  description = 'Subscription',
  prefill = {},
  theme = { color: '#22C79A' },
}) {
  const Razorpay = await loadRazorpayScript();

  return new Promise((resolve, reject) => {
    const options = {
      key: keyId,
      order_id: orderId,
      amount: Math.round(amount), // Backend already returns paise
      currency,
      name,
      description,
      prefill,
      theme,
      handler: (response) => {
        // response: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
        resolve({
          orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: () => reject(new Error('Payment cancelled')),
      },
    };

    const rzp = new Razorpay(options);
    rzp.on('payment.failed', (response) => {
      reject(new Error(response.error?.description || 'Payment failed'));
    });
    rzp.open();
  });
}

export default { openRazorpayCheckout };
