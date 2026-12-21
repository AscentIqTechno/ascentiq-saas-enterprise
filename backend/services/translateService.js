import { translate } from '@vitalets/google-translate-api';
import Translation from '../models/core/Translation.js';

const SUPPORTED_LOCALES = ['en', 'zh', 'ja', 'hi'];

export async function translateText(text, targetLocale) {
  if (!text || targetLocale === 'en') return text;
  try {
    const res = await translate(text, { to: targetLocale, from: 'en' });
    return res.text;
  } catch (err) {
    console.error(`Translation failed for ${targetLocale}:`, err.message);
    return text; // fallback to source
  }
}

export async function getTranslatedEntity({ tenantId, entityType, entityId, field, locale, sourceText }) {
  if (locale === 'en' || !locale) return sourceText;

  // 1. Check cache
  const cached = await Translation.findOne({ tenantId, entityType, entityId, field, locale });
  if (cached) return cached.text;

  // 2. Translate and save
  const translated = await translateText(sourceText, locale);
  await Translation.findOneAndUpdate(
    { tenantId, entityType, entityId, field, locale },
    { text: translated, sourceText, updatedAt: new Date() },
    { upsert: true }
  );
  return translated;
}

export async function translateAllLocales({ tenantId, entityType, entityId, field, sourceText }) {
  const results = { en: sourceText };
  for (const locale of SUPPORTED_LOCALES) {
    if (locale === 'en') continue;
    results[locale] = await getTranslatedEntity({ tenantId, entityType, entityId, field, locale, sourceText });
  }
  return results;
}

export { SUPPORTED_LOCALES };
