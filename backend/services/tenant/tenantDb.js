import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { Tenant } from '../../models/core/Tenant.js';
import { decryptSecret } from '../../utils/secretCrypto.js';
import { logger } from '../../config/logger.js';

const cache = new Map();

function buildPlatformTenantUri(tenantId) {
  const base = env.mongoUri;
  const m = base.match(/^(mongodb(?:\+srv)?:\/\/[^/]+)\/([^?]*)(\?.*)?$/);
  if (!m) return base;
  const [, prefix, , query = ''] = m;
  return `${prefix}/ascentiq_t_${String(tenantId)}${query}`;
}

export async function getTenantConnection(tenantId) {
  const key = String(tenantId);
  if (cache.has(key)) return cache.get(key);
  const tenant = await Tenant.findById(tenantId).lean();
  if (!tenant) throw new Error('Tenant not found');
  let uri;
  if (tenant.dbMode === 'byodb') {
    if (!tenant.dbUriEnc) throw new Error('BYODB selected but no database URI saved');
    uri = decryptSecret(tenant.dbUriEnc);
  } else {
    uri = buildPlatformTenantUri(tenant._id);
  }
  const conn = mongoose.createConnection(uri, { serverSelectionTimeoutMS: 10000 });
  await conn.asPromise();
  logger.info(`Tenant DB connected: ${tenant.slug} (${tenant.dbMode})`);
  cache.set(key, conn);
  return conn;
}

export async function closeTenantConnection(tenantId) {
  const key = String(tenantId);
  const c = cache.get(key);
  if (c) { await c.close().catch(() => {}); cache.delete(key); }
}
