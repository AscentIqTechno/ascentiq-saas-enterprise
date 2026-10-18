import { HrmsSetting } from '../../models/apps/ascentiq-hrms/HrmsSetting.js';
import { decryptSecret } from '../../utils/crypto.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

/**
 * RazorpayX payout service.
 *
 * Modes:
 *   - mock: returns a synthetic pout_mock_xxx id, no network call
 *   - test: real call to RazorpayX sandbox
 *   - live: real call to RazorpayX production
 *
 * Reads per-tenant credentials from HrmsSetting.payoutGateway.
 */

const generateMockId = () =>
  'pout_mock_' + Math.random().toString(36).slice(2, 12);

/**
 * Load and decrypt the tenant's payout gateway config.
 * Throws on missing config or disabled gateway.
 */
export async function loadGateway(tenantId) {
  const settings = await HrmsSetting.getForTenant(tenantId);
  const g = settings.payoutGateway || {};

  if (!g.provider || g.provider !== 'razorpayx') {
    throw new Error('Payout gateway not configured. Set it in Settings → Payout gateway.');
  }
  if (!g.enabled) {
    throw new Error('Payout gateway is disabled. Enable it in Settings → Payout gateway.');
  }
  if (!g.keyId) {
    throw new Error('RazorpayX Key ID is missing.');
  }
  if (!g.keySecretEnc) {
    throw new Error('RazorpayX Key Secret is missing.');
  }

  const keySecret = decryptSecret(g.keySecretEnc);
  if (!keySecret) {
    throw new Error('Failed to decrypt RazorpayX Key Secret. Check PAYOUT_ENCRYPTION_KEY.');
  }

  const mode = g.mode || 'mock';

  if ((mode === 'test' || mode === 'live') && !g.accountNumber) {
    throw new Error('RazorpayX account number is required for test/live payouts.');
  }

  return { keyId: g.keyId, keySecret, accountNumber: g.accountNumber, mode };
}

/**
 * Basic auth header for RazorpayX.
 */
function authHeader(keyId, keySecret) {
  const b64 = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  return `Basic ${b64}`;
}

/**
 * Create a single payout to an employee's bank account.
 *
 * @param {string} tenantId
 * @param {object} args
 * @param {string} args.name            - employee name (account holder)
 * @param {string} args.accountNumber   - employee bank account number
 * @param {string} args.ifsc            - employee IFSC
 * @param {number} args.amountPaise     - amount in paise
 * @param {string} args.reference       - unique reference (slip number)
 * @param {string} [args.narration]     - text shown on bank statement
 * @param {string} [args.mode]          - IMPS | NEFT | RTGS | UPI (default IMPS)
 */
export async function createPayout(tenantId, args) {
  const gateway = await loadGateway(tenantId);
  const {
    name, accountNumber, ifsc, amountPaise, reference,
    narration = 'Salary', mode: payMode = 'IMPS',
  } = args;

  if (!accountNumber || !ifsc) {
    throw new Error('Employee bank account number and IFSC are required to pay this slip.');
  }
  if (!amountPaise || amountPaise <= 0) {
    throw new Error('Payout amount must be greater than zero.');
  }

  // ── Mock mode: no network call ──────────────────────────
  if (gateway.mode === 'mock') {
    const payoutId = generateMockId();
    logger.info(`[razorpayx:mock] payout ${payoutId} → ${name} ₹${amountPaise / 100} (ref ${reference})`);
    return {
      payoutId,
      status: 'processed',
      mode: 'mock',
      raw: { mock: true, payoutId, amount: amountPaise, reference },
    };
  }

  // ── Test / Live: real HTTP call ────────────────────────
  const url = `${env.razorpayx.baseUrl}/payouts`;
  const idempotencyKey = `slip-${reference}`;

  const payload = {
    account_number: gateway.accountNumber,
    amount: amountPaise,
    currency: 'INR',
    mode: payMode,
    purpose: 'salary',
    queue_if_low_balance: true,
    reference_id: reference,
    narration: String(narration).slice(0, 30),
    fund_account: {
      account_type: 'bank_account',
      bank_account: {
        name: name || 'Employee',
        ifsc: String(ifsc).toUpperCase(),
        account_number: String(accountNumber),
      },
      contact: {
        name: name || 'Employee',
        type: 'employee',
        reference_id: `emp-${reference}`,
      },
    },
  };

  logger.info(`[razorpayx:${gateway.mode}] POST ${url} ref=${reference} amount=${amountPaise}`);

  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: authHeader(gateway.keyId, gateway.keySecret),
        'Content-Type': 'application/json',
        'X-Payout-Idempotency': idempotencyKey,
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    throw new Error(`RazorpayX network error: ${err.message}`);
  }

  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not json */ }

  if (!res.ok) {
    const msg = json?.error?.description || json?.message || text.slice(0, 300);
    throw new Error(`RazorpayX ${res.status}: ${msg}`);
  }

  return {
    payoutId: json?.id || '',
    status: json?.status || 'processing',
    mode: gateway.mode,
    raw: json,
  };
}
