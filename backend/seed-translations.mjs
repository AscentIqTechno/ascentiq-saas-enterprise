import { connectDB } from './config/db.js';
import { SiteContent } from './models/core/SiteContent.js';
import { translateText } from './services/translateService.js';

const LOCALES = ['zh', 'ja', 'hi'];
const SOURCE_LOCALE = 'en';

// Recursively translate string values in an object
async function translateDeep(obj, locale, cache = new Map()) {
  if (typeof obj === 'string') {
    const trimmed = obj.trim();
    if (!trimmed) return obj;
    // Skip URLs, emails, phone, colors, anchors, css-like values
    if (
      /^https?:\/\//.test(trimmed) ||
      /^#/.test(trimmed) ||
      /^\/[a-z]/i.test(trimmed) ||
      /^[\w.+-]+@[\w.-]+\.\w+$/.test(trimmed) ||
      /^[+\d][\d\s-]{6,}$/.test(trimmed) ||
      /^[0-9a-fA-F]{3,8}$/.test(trimmed) ||
      /^[A-Za-z]+,?\s*(sans-serif|serif|monospace)$/i.test(trimmed) ||
      /^\d+(\.\d+)?(px|em|rem|%)?$/.test(trimmed)
    ) {
      return obj;
    }
    if (cache.has(obj)) return cache.get(obj);
    const t = await translateText(obj, locale);
    cache.set(obj, t);
    return t;
  }
  if (Array.isArray(obj)) {
    const out = [];
    for (const item of obj) out.push(await translateDeep(item, locale, cache));
    return out;
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = await translateDeep(v, locale, cache);
    }
    return out;
  }
  return obj;
}

async function run() {
  await connectDB();

  const enDoc = await SiteContent.findOne({ key: 'homepage', locale: SOURCE_LOCALE }).lean();
  if (!enDoc) { console.error('No en homepage doc'); process.exit(1); }

  const source = enDoc.published || enDoc.draft || {};
  console.log('Source keys:', Object.keys(source));

  for (const locale of LOCALES) {
    console.log(`\n=== Translating to ${locale} ===`);
    const existing = await SiteContent.findOne({ key: 'homepage', locale }).lean();
    if (existing) {
      console.log(`Skipping ${locale} — doc exists`);
      continue;
    }

    const translated = await translateDeep(source, locale);
    const doc = new SiteContent({
      key: 'homepage',
      locale,
      draft: translated,
      published: translated,
      isPublished: true,
      publishedAt: new Date(),
      version: 1,
    });
    await doc.save();
    console.log(`✅ Created homepage doc for locale: ${locale}`);
  }

  // Also copy theme doc for each locale (theme has no translatable text usually)
  const themeEn = await SiteContent.findOne({ key: 'theme', locale: SOURCE_LOCALE }).lean();
  if (themeEn) {
    for (const locale of LOCALES) {
      const existing = await SiteContent.findOne({ key: 'theme', locale }).lean();
      if (existing) continue;
      const themeDoc = new SiteContent({
        key: 'theme',
        locale,
        draft: themeEn.draft,
        published: themeEn.published,
        isPublished: themeEn.isPublished,
        publishedAt: themeEn.publishedAt,
        version: themeEn.version || 1,
      });
      await themeDoc.save();
      console.log(`✅ Created theme doc for locale: ${locale}`);
    }
  }

  console.log('\nDone.');
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });
