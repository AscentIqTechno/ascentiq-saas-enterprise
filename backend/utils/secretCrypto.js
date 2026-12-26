import crypto from 'crypto';
import { env } from '../config/env.js';

const KEY = crypto.createHash('sha256').update(env.SECRETS_KEY || env.JWT_SECRET || 'dev-fallback-key').digest();
const ALGO = 'aes-256-gcm';

export function encryptSecret(plain) {
  if (!plain) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
}

export function decryptSecret(value) {
  if (!value || !String(value).startsWith('enc:v1:')) return value;
  const [, , ivHex, tagHex, dataHex] = String(value).split(':');
  const decipher = crypto.createDecipheriv(ALGO, KEY, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

export function isEncrypted(value) {
  return typeof value === 'string' && value.startsWith('enc:v1:');
}
