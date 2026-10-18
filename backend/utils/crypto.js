import crypto from 'crypto';

export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');

export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const safeEqual = (a = '', b = '') => {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};

export const numericOtp = (digits = 6) =>
  String(crypto.randomInt(0, 10 ** digits)).padStart(digits, '0');

export const tokenFamilyId = () => randomToken(16);

// ════════════════════════════════════════════════════════════════════
//  AES-256-GCM — for encrypting sensitive credentials (payout keys, etc.)
// ════════════════════════════════════════════════════════════════════
import { env } from '../config/env.js';

const PAYOUT_KEY_HEX = env.payoutEncryptionKey || '';

const getKey = () => {
  if (!PAYOUT_KEY_HEX || PAYOUT_KEY_HEX.length !== 64) {
    throw new Error('PAYOUT_ENCRYPTION_KEY missing or invalid — must be 64 hex chars');
  }
  return Buffer.from(PAYOUT_KEY_HEX, 'hex');
};

/**
 * Encrypt a plaintext string → base64 ciphertext (iv + tag + data).
 */
export const encryptSecret = (plain) => {
  if (!plain) return '';
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString('base64');
};

/**
 * Decrypt a base64 ciphertext produced by encryptSecret.
 */
export const decryptSecret = (b64) => {
  if (!b64) return '';
  try {
    const key = getKey();
    const buf = Buffer.from(b64, 'base64');
    const iv = buf.slice(0, 12);
    const tag = buf.slice(12, 28);
    const data = buf.slice(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
};

/**
 * Mask a secret for safe display: shows last 4 chars only.
 */
export const maskSecret = (secret) => {
  if (!secret) return '';
  const s = String(secret);
  if (s.length <= 4) return '••••';
  return '••••••••' + s.slice(-4);
};
