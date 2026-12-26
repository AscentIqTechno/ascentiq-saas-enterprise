import { connectDB } from './config/db.js';
import { Product } from './models/core/Product.js';
import { Category } from './models/core/Category.js';

const productTranslations = {
  'ascentiq-hrms': {
    hi: { tagline: 'लोग, उपस्थिति और पेरोल — एक ही वर्कस्पेस में।', description: 'एक ही डैशबोर्ड से कर्मचारियों, विभागों, उपस्थिति, छुट्टियों और पेरोल का प्रबंधन करें।', pricingLabel: '₹99/माह से' },
    zh: { tagline: '人员、考勤和薪资——在一个工作空间中。', description: '从一个仪表盘管理员工、部门、考勤、请假和薪资。', pricingLabel: '₹99/月起' },
    ja: { tagline: '人材、勤怠、給与 — 1つのワークスペースで。', description: '1つのダッシュボードから従業員、部門、勤怠、休暇、給与を管理。', pricingLabel: '₹99/月から' },
  },
  'ascentiq-jira': {
    hi: { tagline: 'प्रोजेक्ट, इश्यू, स्प्रिंट और टीम बोर्ड।', description: 'कानबन और स्क्रम बोर्ड के साथ स्प्रिंट की योजना बनाएं, इश्यू ट्रैक करें और वर्कफ़्लो प्रबंधित करें।', pricingLabel: '₹49/माह से' },
    zh: { tagline: '项目、问题、冲刺和团队看板。', description: '使用看板和 Scrum 板规划冲刺、跟踪问题并管理项目工作流。', pricingLabel: '₹49/月起' },
    ja: { tagline: 'プロジェクト、課題、スプリント、チームボード。', description: 'カンバンとスクラムボードでスプリントを計画し、課題を追跡し、ワークフローを管理。', pricingLabel: '₹49/月から' },
  },
  'ascentiq-follow': {
    hi: { tagline: 'लीड ट्रैक करें और सौदे बंद करें।', description: 'CRM और फॉलो-अप टूल।' },
    zh: { tagline: '跟踪潜在客户并完成交易。', description: 'CRM 和跟进工具。' },
    ja: { tagline: 'リードを追跡し、取引を成立させる。', description: 'CRM とフォローアップツール。' },
  },
  'ascentiq-chat': {
    hi: { tagline: 'टीम मैसेजिंग जो आपकी WhatsApp उथल-पुथल को बदल देती है।', description: 'टीम मैसेजिंग।' },
    zh: { tagline: '替代 WhatsApp 混乱的团队消息。', description: '团队消息。' },
    ja: { tagline: 'WhatsAppの混乱を置き換えるチームメッセージング。', description: 'チームメッセージング。' },
  },
  'ascentiq-wiki': {
    hi: { tagline: 'आपकी टीम का नॉलेज बेस — खोजने योग्य और हमेशा अप-टू-डेट।', description: 'टीम ज्ञान आधार।' },
    zh: { tagline: '你团队的知识库——可搜索且始终最新。', description: '团队知识库。' },
    ja: { tagline: 'チームのナレッジベース — 検索可能で常に最新。', description: 'チームナレッジベース。' },
  },
  'ascentiq-srs': {
    hi: { tagline: 'स्पेक लिखें, समीक्षा करें, साइन ऑफ करें — सब एक जगह।', description: 'SRS दस्तावेज़ीकरण।' },
    zh: { tagline: '编写规格、审查、签字——全部在一处。', description: 'SRS 文档。' },
    ja: { tagline: '仕様を書き、レビューし、サインオフ — すべて1か所で。', description: 'SRSドキュメント。' },
  },
  'ecommerce': {
    hi: { tagline: 'ऑनलाइन कुछ भी बेचें — उत्पाद, डिजिटल, सेवाएं।', description: 'ऑनलाइन स्टोर।' },
    zh: { tagline: '在线销售任何东西——产品、数字商品、服务。', description: '在线商店。' },
    ja: { tagline: 'オンラインであらゆるものを販売 — 製品、デジタル、サービス。', description: 'オンラインストア。' },
  },
  'food-order': {
    hi: { tagline: 'रेस्टोरेंट ऑर्डरिंग — मेनू, कार्ट, डिलीवरी।', description: 'फूड ऑर्डरिंग।' },
    zh: { tagline: '餐厅点餐——菜单、购物车、配送。', description: '食品点餐。' },
    ja: { tagline: 'レストラン注文 — メニュー、カート、デリバリー。', description: 'フード注文。' },
  },
  'booking': {
    hi: { tagline: 'ग्राहकों को ऑनलाइन आपकी सेवाएं बुक करने दें।', description: 'बुकिंग सिस्टम।' },
    zh: { tagline: '让客户在线预订你的服务。', description: '预订系统。' },
    ja: { tagline: '顧客がオンラインでサービスを予約できるように。', description: '予約システム。' },
  },
  'link-in-bio': {
    hi: { tagline: 'एक लिंक में आपकी सारी लिंक्स।', description: 'बायो लिंक।' },
    zh: { tagline: '一个链接包含你所有的链接。', description: '生物链接。' },
    ja: { tagline: '1つのリンクにすべてのリンクを。', description: 'バイオリンク。' },
  },
  'url-shortener': {
    hi: { tagline: 'लंबे URL को छोटा करें।', description: 'URL शॉर्टनर।' },
    zh: { tagline: '缩短长 URL。', description: 'URL 缩短器。' },
    ja: { tagline: '長いURLを短縮。', description: 'URLショートナー。' },
  },
  'ascentiq-chat-ai': {
    hi: { tagline: 'AI-संचालित चैट सहायक।', description: 'AI चैट।' },
    zh: { tagline: 'AI 驱动的聊天助手。', description: 'AI 聊天。' },
    ja: { tagline: 'AI駆動のチャットアシスタント。', description: 'AIチャット。' },
  },
  'ascentiq-agents': {
    hi: { tagline: 'AI एजेंट जो काम करते हैं।', description: 'AI एजेंट।' },
    zh: { tagline: '会工作的 AI 代理。', description: 'AI 代理。' },
    ja: { tagline: '仕事をするAIエージェント。', description: 'AIエージェント。' },
  },
};

const categoryTranslations = {
  development: {
    hi: { name: 'विकास', description: 'टीम उत्पादकता, कोड, दस्तावेज़ और सहयोग।' },
    zh: { name: '开发', description: '团队生产力、代码、文档和协作。' },
    ja: { name: '開発', description: 'チームの生産性、コード、ドキュメント、コラボレーション。' },
  },
  marketplace: {
    hi: { name: 'मार्केटप्लेस', description: 'ऑनलाइन बेचने के लिए तैयार ऐप्स।' },
    zh: { name: '市场', description: '可直接在线销售的应用。' },
    ja: { name: 'マーケットプレイス', description: 'オンライン販売のための既製アプリ。' },
  },
  standalone: {
    hi: { name: 'स्टैंडअलोन टूल्स', description: 'एक-बार के उपकरण।' },
    zh: { name: '独立工具', description: '一次性工具。' },
    ja: { name: 'スタンドアロンツール', description: '一回限りのツール。' },
  },
  ai: {
    hi: { name: 'AI और एजेंट', description: 'AI-संचालित ऐप्स और एजेंट।' },
    zh: { name: 'AI 与代理', description: 'AI 驱动的应用和代理。' },
    ja: { name: 'AIとエージェント', description: 'AI駆動のアプリとエージェント。' },
  },
  business: {
    hi: { name: 'व्यवसाय', description: 'व्यवसाय संचालन ऐप्स।' },
    zh: { name: '业务', description: '业务运营应用。' },
    ja: { name: 'ビジネス', description: 'ビジネス運営アプリ。' },
  },
};

await connectDB();

for (const [slug, tr] of Object.entries(productTranslations)) {
  const r = await Product.updateOne({ slug }, { $set: { translations: tr } });
  console.log(`Product ${slug}: ${r.modifiedCount ? 'updated' : 'not found'}`);
}

for (const [slug, tr] of Object.entries(categoryTranslations)) {
  const r = await Category.updateOne({ slug }, { $set: { translations: tr } });
  console.log(`Category ${slug}: ${r.modifiedCount ? 'updated' : 'not found'}`);
}

console.log('\nDone.');
process.exit(0);
