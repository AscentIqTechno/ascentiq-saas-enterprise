import { getSettings, updateSettings } from '../../../services/platform/index.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { ok } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { encryptSecret } from '../../../utils/secretCrypto.js';

const SECRET_PATHS = [
  ['storage', 'secretKey'],
  ['payments', 'secret'],
  ['payments', 'webhookSecret'],
];

const maskSettings = (settings) => {
  const s = JSON.parse(JSON.stringify(settings || {}));
  if (s.payments) {
    s.payments.apiKeySet = !!s.payments.apiKey;
    s.payments.secretSet = !!s.payments.secret;
    s.payments.webhookSecretSet = !!s.payments.webhookSecret;
    // keep apiKey (public Key ID) visible to admin so form can show it;
    // never return secrets
    delete s.payments.secret;
    delete s.payments.webhookSecret;
  }
  if (s.storage) {
    s.storage.secretKeySet = !!s.storage.secretKey;
    delete s.storage.secretKey;
  }
  return s;
};

export const getPlatformSettings = asyncHandler(async (_req, res) => {
  const settings = await getSettings({ useCache: false });
  return ok(res, { settings: maskSettings(settings) });
});

export const updatePlatformSettings = asyncHandler(async (req, res) => {
  const patch = JSON.parse(JSON.stringify(req.body || {}));
  const current = await getSettings({ useCache: false });

  // merge nested + encrypt new secrets + drop empty (keep existing)
  for (const [group, field] of SECRET_PATHS) {
    if (patch[group] && field in patch[group]) {
      const v = patch[group][field];
      if (!v) {
        delete patch[group][field];                 // empty = keep existing
      } else {
        patch[group][field] = encryptSecret(v);     // encrypt before save
      }
    }
  }
  if (patch.payments) patch.payments = { ...(current.payments || {}), ...patch.payments };
  if (patch.storage) patch.storage = { ...(current.storage || {}), ...patch.storage };

  const updated = await updateSettings(patch, req.user._id);

  // audit: only field names, never values
  await auditLog({
    action: 'platform.settings_updated',
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    changes: Object.keys(patch).map((k) => (patch[k] && typeof patch[k] === 'object' ? `${k}.*` : k)),
    message: 'Platform settings updated',
  });

  return ok(res, { settings: maskSettings(updated) }, 'Settings updated');
});
