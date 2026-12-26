import { connectDB } from './config/db.js';
import { SiteContent } from './models/core/SiteContent.js';

await connectDB();

const en = await SiteContent.findOne({ key: 'homepage', locale: 'en' }).lean();
if (!en) { console.error('No (homepage,en) doc'); process.exit(1); }

const enDraft = en.draft || {};
const brand = enDraft.brand || {};
const navLinks = enDraft.nav?.links || [];
const hero0 = enDraft.hero?.slides?.[0] || {};
const about = enDraft.about || {};
const contact = enDraft.contact || {};
const footer = enDraft.footer || {};

const labelMap = {
  hi: { 'Home':'होम','Platform':'प्लेटफ़ॉर्म','Products':'उत्पाद','Pricing':'मूल्य','FAQ':'सामान्य प्रश्न','Contact':'संपर्क' },
  zh: { 'Home':'首页','Platform':'平台','Products':'产品','Pricing':'价格','FAQ':'常见问题','Contact':'联系' },
  ja: { 'Home':'ホーム','Platform':'プラットフォーム','Products':'製品','Pricing':'価格','FAQ':'よくある質問','Contact':'お問い合わせ' },
};

const tr = {
  hi: {
    brand: { name: 'AscentIQ एंटरप्राइज़ेज़', shortName: brand.shortName || 'AscentIQ', tagline: 'द अल्टीमेट SaaS प्लेटफ़ॉर्म' },
    nav: { links: navLinks.map((l) => ({ ...l, label: labelMap.hi[l.label] || l.label })) },
    hero: { slides: [{ ...hero0, title: 'AI-संचालित SaaS प्लेटफ़ॉर्म', subtitle: 'एक ही स्थान पर सभी ऐप्स प्रबंधित करें।', cta: { ...(hero0.cta||{}), label: 'शुरू करें' } }] },
    about: { ...about, tag: 'हमारे बारे में', title: 'AI के साथ व्यवसाय बढ़ाएं' },
    contact: { ...contact, tag: 'संपर्क', title: 'हमसे संपर्क करें', ctaText: 'संदेश भेजें' },
    footer: { ...footer, copyright: '© AscentIQ. सर्वाधिकार सुरक्षित।' },
  },
  zh: {
    brand: { name: 'AscentIQ 企业版', shortName: brand.shortName || 'AscentIQ', tagline: '终极 SaaS 平台' },
    nav: { links: navLinks.map((l) => ({ ...l, label: labelMap.zh[l.label] || l.label })) },
    hero: { slides: [{ ...hero0, title: 'AI 驱动的 SaaS 平台', subtitle: '在一个地方管理所有应用。', cta: { ...(hero0.cta||{}), label: '开始使用' } }] },
    about: { ...about, tag: '关于我们', title: '用 AI 发展您的业务' },
    contact: { ...contact, tag: '联系', title: '联系我们', ctaText: '发送消息' },
    footer: { ...footer, copyright: '© AscentIQ. 保留所有权利。' },
  },
  ja: {
    brand: { name: 'AscentIQ エンタープライズ', shortName: brand.shortName || 'AscentIQ', tagline: '究極の SaaS プラットフォーム' },
    nav: { links: navLinks.map((l) => ({ ...l, label: labelMap.ja[l.label] || l.label })) },
    hero: { slides: [{ ...hero0, title: 'AI 駆動の SaaS プラットフォーム', subtitle: 'すべてのアプリを一か所で管理。', cta: { ...(hero0.cta||{}), label: '始める' } }] },
    about: { ...about, tag: '私たちについて', title: 'AI でビジネスを成長させる' },
    contact: { ...contact, tag: 'お問い合わせ', title: 'お問い合わせ', ctaText: 'メッセージを送る' },
    footer: { ...footer, copyright: '© AscentIQ. All rights reserved.' },
  },
};

for (const [locale, fields] of Object.entries(tr)) {
  let doc = await SiteContent.findOne({ key: 'homepage', locale });
  if (!doc) doc = new SiteContent({ key: 'homepage', locale, draft: {}, published: {} });
  const base = doc.draft?.toObject?.() || doc.draft || {};
  doc.draft = { ...base, ...fields };
  doc.published = { ...(doc.published?.toObject?.() || doc.published || {}), ...fields };
  doc.isPublished = true;
  doc.publishedAt = new Date();
  doc.markModified('draft');
  doc.markModified('published');
  await doc.save();
  console.log(`✅ (homepage, ${locale}) seeded`);
}
console.log('Done');
process.exit(0);
