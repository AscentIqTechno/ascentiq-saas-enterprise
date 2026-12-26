import { connectDB } from './config/db.js';
import { Product } from './models/core/Product.js';

await connectDB();

const missing = [
  {
    slug: 'leadreachxpro',
    appSlug: 'leadreachxpro',
    name: 'LeadReachXPro',
    shortName: 'LeadReach',
    tagline: 'Track leads and close deals.',
    description: 'CRM and follow-up tool for sales teams.',
    category: 'business',
    icon: '📈',
    color: '#F59E0B',
    type: 'saas',
    status: 'available',
    isActive: true,
    isPublic: true,
    isFeatured: true,
    translations: {
      hi: { tagline: 'लीड ट्रैक करें और सौदे बंद करें।', description: 'बिक्री टीमों के लिए CRM और फॉलो-अप टूल।' },
      zh: { tagline: '跟踪潜在客户并完成交易。', description: '面向销售团队的 CRM 和跟进工具。' },
      ja: { tagline: 'リードを追跡し、取引を成立させる。', description: '営業チーム向けのCRMとフォローアップツール。' },
    },
  },
  {
    slug: 'builder',
    appSlug: 'builder',
    name: 'AscentIQ Builder',
    shortName: 'Builder',
    tagline: 'Build websites in minutes. No code needed.',
    description: 'Drag, drop, publish — build websites without code.',
    category: 'development',
    icon: '🌐',
    color: '#10B981',
    type: 'saas',
    status: 'available',
    isActive: true,
    isPublic: true,
    isFeatured: true,
    translations: {
      hi: { tagline: 'मिनटों में वेबसाइट बनाएं। कोड की ज़रूरत नहीं।', description: 'ड्रैग, ड्रॉप, पब्लिश — बिना कोड वेबसाइट बनाएं।' },
      zh: { tagline: '几分钟内建站。无需代码。', description: '拖放、发布——无需代码构建网站。' },
      ja: { tagline: '数分でサイト構築。コード不要。', description: 'ドラッグ、ドロップ、公開 — コードなしでウェブサイトを構築。' },
    },
  },
];

for (const data of missing) {
  const exists = await Product.findOne({ $or: [{ slug: data.slug }, { appSlug: data.appSlug }] });
  if (exists) {
    console.log(`Skip ${data.slug} — exists`);
    continue;
  }
  await Product.create(data);
  console.log(`✅ Created: ${data.slug}`);
}

process.exit(0);
