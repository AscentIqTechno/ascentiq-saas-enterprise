import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { translateText, translateAllLocales, SUPPORTED_LOCALES } from '../../../services/translateService.js';

export const translate = asyncHandler(async (req, res) => {
  const { text, target } = req.body;
  if (!text || !target) return fail(res, 'text and target are required', 400);
  if (!SUPPORTED_LOCALES.includes(target)) return fail(res, `Unsupported target locale. Supported: ${SUPPORTED_LOCALES.join(', ')}`, 400);

  const translatedText = await translateText(text, target);
  return ok(res, { translatedText, target }, 'Translation successful');
});

export const translateAll = asyncHandler(async (req, res) => {
  const { text, entityType = 'ui', entityId = 'global', field = 'text' } = req.body;
  if (!text) return fail(res, 'text is required', 400);
  const tenantId = req.tenant?._id || req.user?.activeTenantId;
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const translations = await translateAllLocales({ tenantId, entityType, entityId, field, sourceText: text });
  return ok(res, { translations }, 'All translations ready');
});
