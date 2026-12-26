import { PlatformSetting } from '../../models/core/PlatformSetting.js';
import { logger } from '../../config/logger.js';

let cache = null;
let cacheExpires = 0;
const CACHE_TTL_MS = 30 * 1000;

// Match the actual schema field names
const DEFAULTS = {
  freeMode: false,
  subscriptionsEnabled: true,
  signupOpen: true,
  maintenanceMode: false,
  trialDays: 14,
  platformName: 'AscentIQ',
  tagline: 'Complete IT Hub Solution',
  announcement: { enabled: false, message: '', type: 'info' },
  storage: { backend: 'local', provider: 'custom', endpoint: '', bucket: '', region: '', accessKeyId: '', secretKey: '', forcePathStyle: false },
  payments: { provider: 'stripe', apiKey: '', secret: '', webhookSecret: '', sandbox: true, successUrl: '', cancelUrl: '', enabled: false },
};

/**
 * Get the global platform settings (singleton).
 * Uses caching for 30s to avoid hammering the DB.
 */
export async function getSettings({ useCache = true } = {}) {
  if (useCache && cache && Date.now() < cacheExpires) return cache;

  let doc = await PlatformSetting.findOne({ key: 'global' }).lean();

  // Auto-create if missing
  if (!doc) {
    const created = await PlatformSetting.create({ key: 'global' });
    doc = created.toObject();
    logger.info('Platform settings document created');
  }

  const merged = { ...DEFAULTS, ...doc };
  cache = merged;
  cacheExpires = Date.now() + CACHE_TTL_MS;
  return merged;
}

/**
 * Update settings — whitelist of allowed fields.
 */
export async function updateSettings(patch, updatedBy = null) {
  const clean = {};

  const ALLOWED = [
    'freeMode',
    'subscriptionsEnabled',
    'signupOpen',
    'maintenanceMode',
    'trialDays',
    'platformName',
    'tagline',
    'announcement',
    'storage',
    'payments',
  ];

  for (const k of ALLOWED) {
    if (patch[k] !== undefined) clean[k] = patch[k];
  }

  if (updatedBy) clean.updatedBy = updatedBy;

  const doc = await PlatformSetting.findOneAndUpdate(
    { key: 'global' },
    { $set: clean, $setOnInsert: { key: 'global' } },
    { new: true, upsert: true }
  ).lean();

  // Bust cache
  cache = null;
  cacheExpires = 0;

  logger.info(`Platform settings updated: ${Object.keys(clean).join(', ')}`);
  return doc;
}

export function invalidateCache() {
  cache = null;
  cacheExpires = 0;
}
