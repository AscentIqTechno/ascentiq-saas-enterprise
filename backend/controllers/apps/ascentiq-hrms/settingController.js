import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { HrmsSetting as BaseHrmsSetting } from '../../../models/apps/ascentiq-hrms/HrmsSetting.js';
import { cloudinaryService } from '../../../services/upload/cloudinaryService.js';
import { encryptSecret, decryptSecret, maskSecret } from '../../../utils/crypto.js';
import { env } from '../../../config/env.js';
import { TenantAppConfig } from '../../../models/core/TenantAppConfig.js';
import { Tenant } from '../../../models/core/Tenant.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

// ════════════════════════════════════════════════════════════════════
//  General HRMS settings
// ════════════════════════════════════════════════════════════════════
export const getSettings = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);
  const settings = await HrmsSetting.getForTenant(tenantId);
  return ok(res, { settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  // Strip anything payout-related from the general update — those use
  // the dedicated endpoints so secrets get encrypted
  const { payoutGateway, ...safe } = req.body || {};

  const settings = await HrmsSetting.findOneAndUpdate(
    { tenantId },
    { $set: { ...safe, updatedBy: req.hrmsUser._id } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return ok(res, { settings }, 'Settings saved');
});

// ════════════════════════════════════════════════════════════════════
//  Payout gateway — RazorpayX credentials
// ════════════════════════════════════════════════════════════════════

const toSafeGateway = (g = {}) => ({
  provider: g.provider || '',
  mode: g.mode || 'mock',
  enabled: !!g.enabled,
  keyId: g.keyId || '',
  accountNumber: g.accountNumber || '',
  hasKeySecret: !!g.keySecretEnc,
  hasWebhookSecret: !!g.webhookSecretEnc,
  keySecretMasked: g.keySecretEnc ? maskSecret(decryptSecret(g.keySecretEnc)) : '',
  lastTestedAt: g.lastTestedAt || null,
  lastTestStatus: g.lastTestStatus || '',
  lastTestMessage: g.lastTestMessage || '',
});

export const getPayoutGateway = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const settings = await HrmsSetting.getForTenant(tenantId);
  const g = settings.payoutGateway || {};

  return ok(res, { gateway: toSafeGateway(g) });
});

export const updatePayoutGateway = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const settings = await HrmsSetting.getForTenant(tenantId);
  const current = settings.payoutGateway || {};

  const body = req.body || {};
  const next = {
    provider: body.provider !== undefined ? body.provider : (current.provider || ''),
    mode: body.mode !== undefined ? body.mode : (current.mode || 'mock'),
    enabled: body.enabled !== undefined ? !!body.enabled : !!current.enabled,
    keyId: body.keyId !== undefined ? String(body.keyId).trim() : (current.keyId || ''),
    accountNumber: body.accountNumber !== undefined ? String(body.accountNumber).trim() : (current.accountNumber || ''),
    keySecretEnc: current.keySecretEnc || '',
    webhookSecretEnc: current.webhookSecretEnc || '',
    lastTestedAt: current.lastTestedAt || null,
    lastTestStatus: current.lastTestStatus || '',
    lastTestMessage: current.lastTestMessage || '',
  };

  // Only overwrite the encrypted secret when a new plaintext is provided
  if (body.keySecret && String(body.keySecret).trim()) {
    next.keySecretEnc = encryptSecret(String(body.keySecret).trim());
  }
  if (body.webhookSecret && String(body.webhookSecret).trim()) {
    next.webhookSecretEnc = encryptSecret(String(body.webhookSecret).trim());
  }

  settings.payoutGateway = next;
  settings.updatedBy = req.hrmsUser._id;
  await settings.save();

  return ok(res, { gateway: toSafeGateway(settings.payoutGateway) }, 'Payout gateway saved');
});

export const testPayoutConnection = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const settings = await HrmsSetting.getForTenant(tenantId);
  const g = settings.payoutGateway || {};

  if (!g.keyId) return fail(res, 'Key ID is required before testing', 400);
  if (!g.keySecretEnc) return fail(res, 'Key Secret is required before testing', 400);

  const keySecret = decryptSecret(g.keySecretEnc);
  const mode = g.mode || 'mock';

  let ok_ = false;
  let message = '';

  if (mode === 'mock') {
    ok_ = true;
    message = 'Mock mode — credentials stored, no live check performed.';
  } else {
    // Live or test mode — hit RazorpayX /contacts with Basic auth
    try {
      const auth = Buffer.from(`${g.keyId}:${keySecret}`).toString('base64');
      const r = await fetch(`${env.razorpayx.baseUrl}/contacts?count=1`, {
        method: 'GET',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
      });
      if (r.ok) {
        ok_ = true;
        message = `Connected to RazorpayX (${mode} mode).`;
      } else {
        const text = await r.text().catch(() => '');
        ok_ = false;
        message = `RazorpayX returned ${r.status}: ${text.slice(0, 200)}`;
      }
    } catch (err) {
      ok_ = false;
      message = `Network error: ${err.message}`;
    }
  }

  g.lastTestedAt = new Date();
  g.lastTestStatus = ok_ ? 'ok' : 'failed';
  g.lastTestMessage = message;
  settings.payoutGateway = g;
  await settings.save();

  if (!ok_) return fail(res, message, 400);
  return ok(res, { gateway: toSafeGateway(settings.payoutGateway) }, message);
});


// ════════════════════════════════════════════════════════════════════
//  Company logo upload
// ════════════════════════════════════════════════════════════════════
export const uploadCompanyLogo = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);
  if (!req.file) return fail(res, 'No file uploaded', 400);

  const settings = await HrmsSetting.getForTenant(tenantId);

  // Delete previous logo from Cloudinary
  if (settings.companyLogoPublicId) {
    await cloudinaryService.deleteAsset(settings.companyLogoPublicId, { tenantId }).catch(() => {});
  }

  const result = await cloudinaryService.uploadBuffer(req.file.buffer, {
      tenantId,
      folder: 'hrms/company-logos',
    publicId: `logo_${tenantId}_${Date.now()}`,
    transformation: [{ width: 400, height: 400, crop: 'fit' }],
  });

  settings.companyLogo = result.secure_url;
  settings.companyLogoPublicId = result.public_id;
  settings.updatedBy = req.hrmsUser._id;
  await settings.save();

  try {
    await Tenant.updateOne({ _id: tenantId }, { $set: { 'branding.logoUrl': result.secure_url } });
    await TenantAppConfig.updateOne(
      { tenantId, appSlug: 'ascentiq-hrms' },
      { $set: { 'theme.logoUrl': result.secure_url, 'publishConfig.logoUrl': result.secure_url } },
      { upsert: true }
    );
  } catch (e) {
    console.warn('[uploadCompanyLogo] branding sync failed:', e.message);
  }

  return ok(res, { logoUrl: result.secure_url, settings }, 'Logo uploaded');
});

// ════════════════════════════════════════════════════════════════════
//  Company logo delete
// ════════════════════════════════════════════════════════════════════
export const deleteCompanyLogo = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const HrmsSetting = await resolveModel(tenantId, 'HrmsSetting', BaseHrmsSetting);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const settings = await HrmsSetting.getForTenant(tenantId);

  if (settings.companyLogoPublicId) {
    await cloudinaryService.deleteAsset(settings.companyLogoPublicId, { tenantId }).catch(() => {});
  }

  settings.companyLogo = '';
  settings.companyLogoPublicId = '';
  await settings.save();

  return ok(res, { settings }, 'Logo removed');
});
