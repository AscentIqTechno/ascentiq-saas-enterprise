import { connectDB } from './config/db.js';
import { Product } from './models/core/Product.js';

await connectDB();

const map = {
  'ascentiq-chat-ai': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'ascentiq-agents': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'ascentiq-chat': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'ascentiq-wiki': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'ascentiq-srs': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'food-order': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'booking': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'link-in-bio': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'url-shortener': { hi: 'जल्द आ रहा है', zh: '即将推出', ja: '近日公開' },
  'ascentiq-follow': { hi: '₹99/माह से', zh: '₹99/月起', ja: '₹99/月から' },
  'ascentiq-hrms': { hi: '₹99/माह से', zh: '₹99/月起', ja: '₹99/月から' },
  'ascentiq-jira': { hi: '₹49/माह से', zh: '₹49/月起', ja: '₹49/月から' },
};

for (const [slug, tr] of Object.entries(map)) {
  const doc = await Product.findOne({ slug });
  if (!doc) continue;
  const current = doc.translations || {};
  current.hi = { ...(current.hi || {}), pricingLabel: tr.hi };
  current.zh = { ...(current.zh || {}), pricingLabel: tr.zh };
  current.ja = { ...(current.ja || {}), pricingLabel: tr.ja };
  doc.translations = current;
  doc.markModified('translations');
  await doc.save();
  console.log('Updated', slug);
}
console.log('Done');
process.exit(0);
