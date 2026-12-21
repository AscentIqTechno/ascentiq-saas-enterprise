import { connectDB } from './config/db.js';
import { SiteContent } from './models/core/SiteContent.js';
import { translateText } from './services/translateService.js';

const LOCALE = 'ja';
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function translateWithRetry(text, locale, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await translateText(text, locale);
      if (res && res !== text) return res;
    } catch (e) {
      console.warn(`Retry ${i + 1} failed:`, e.message);
    }
    await delay(1500 * (i + 1));
  }
  return text;
}

async function translateDeep(obj) {
  if (typeof obj === 'string') {
    const t = obj.trim();
    if (!t) return obj;
    if (
      /^https?:\/\//.test(t) ||
      /^#/.test(t) ||
      /^\/[a-z]/i.test(t) ||
      /^[\w.+-]+@[\w.-]+\.\w+$/.test(t) ||
      /^[+\d][\d\s-]{6,}$/.test(t) ||
      /^[0-9a-fA-F]{3,8}$/.test(t) ||
      /^[A-Za-z]+,?\s*(sans-serif|serif|monospace)$/i.test(t) ||
      /^\d+(\.\d+)?(px|em|rem|%)?$/.test(t)
    ) return obj;
    return await translateWithRetry(obj, LOCALE);
  }
  if (Array.isArray(obj)) {
    const out = [];
    for (const item of obj) out.push(await translateDeep(item));
    return out;
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = await translateDeep(v);
    return out;
  }
  return obj;
}

await connectDB();
const enDoc = await SiteContent.findOne({ key: 'homepage', locale: 'en' }).lean();
const source = enDoc.published || enDoc.draft;

await SiteContent.deleteOne({ key: 'homepage', locale: LOCALE });
console.log('Deleted old ja doc');

const translated = await translateDeep(source);
const doc = new SiteContent({
  key: 'homepage',
  locale: LOCALE,
  draft: translated,
  published: translated,
  isPublished: true,
  publishedAt: new Date(),
  version: 1,
});
await doc.save();
console.log('✅ Re-created ja homepage doc');
process.exit(0);
