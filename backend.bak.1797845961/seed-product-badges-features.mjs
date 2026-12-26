import { connectDB } from './config/db.js';
import { Product } from './models/core/Product.js';

const extra = {
  'ascentiq-hrms': {
    hi: { badge: 'लोकप्रिय', features: ['कर्मचारी निर्देशिका', 'उपस्थिति ट्रैकिंग', 'छुट्टी प्रबंधन', 'पेरोल'] },
    zh: { badge: '热门', features: ['员工目录', '考勤跟踪', '请假管理', '薪资'] },
    ja: { badge: '人気', features: ['従業員ディレクトリ', '勤怠追跡', '休暇管理', '給与'] },
  },
  'ascentiq-jira': {
    hi: { badge: 'लोकप्रिय', features: ['प्रोजेक्ट', 'इश्यू', 'स्प्रिंट', 'बोर्ड'] },
    zh: { badge: '热门', features: ['项目', '问题', '冲刺', '看板'] },
    ja: { badge: '人気', features: ['プロジェクト', '課題', 'スプリント', 'ボード'] },
  },
  'ascentiq-chat': {
    hi: { badge: 'जल्द', features: ['टीम चैट', 'चैनल', 'DM'] },
    zh: { badge: '即将', features: ['团队聊天', '频道', '私信'] },
    ja: { badge: '近日', features: ['チームチャット', 'チャンネル', 'DM'] },
  },
  'ascentiq-wiki': {
    hi: { badge: 'जल्द', features: ['नॉलेज बेस', 'खोज', 'संस्करण'] },
    zh: { badge: '即将', features: ['知识库', '搜索', '版本'] },
    ja: { badge: '近日', features: ['ナレッジベース', '検索', 'バージョン'] },
  },
  'ascentiq-srs': {
    hi: { badge: 'जल्द', features: ['स्पेक', 'समीक्षा', 'साइन ऑफ'] },
    zh: { badge: '即将', features: ['规格', '审查', '签字'] },
    ja: { badge: '近日', features: ['仕様', 'レビュー', 'サインオフ'] },
  },
  'ecommerce': {
    hi: { badge: 'जल्द', features: ['उत्पाद', 'कार्ट', 'चेकआउट'] },
    zh: { badge: '即将', features: ['产品', '购物车', '结账'] },
    ja: { badge: '近日', features: ['製品', 'カート', 'チェックアウト'] },
  },
  'food-order': {
    hi: { badge: 'जल्द', features: ['मेनू', 'कार्ट', 'डिलीवरी'] },
    zh: { badge: '即将', features: ['菜单', '购物车', '配送'] },
    ja: { badge: '近日', features: ['メニュー', 'カート', 'デリバリー'] },
  },
  'booking': {
    hi: { badge: 'जल्द', features: ['स्लॉट', 'कैलेंडर', 'पेमेंट'] },
    zh: { badge: '即将', features: ['时段', '日历', '支付'] },
    ja: { badge: '近日', features: ['スロット', 'カレンダー', '決済'] },
  },
  'link-in-bio': {
    hi: { badge: 'जल्द', features: ['लिंक', 'ब्रांडिंग', 'विश्लेषण'] },
    zh: { badge: '即将', features: ['链接', '品牌', '分析'] },
    ja: { badge: '近日', features: ['リンク', 'ブランディング', '分析'] },
  },
  'url-shortener': {
    hi: { badge: 'जल्द', features: ['शॉर्ट लिंक', 'QR', 'विश्लेषण'] },
    zh: { badge: '即将', features: ['短链接', '二维码', '分析'] },
    ja: { badge: '近日', features: ['短縮リンク', 'QR', '分析'] },
  },
  'ascentiq-chat-ai': {
    hi: { badge: 'AI', features: ['चैट', 'सहायक', 'स्मार्ट'] },
    zh: { badge: 'AI', features: ['聊天', '助手', '智能'] },
    ja: { badge: 'AI', features: ['チャット', 'アシスタント', 'スマート'] },
  },
  'ascentiq-agents': {
    hi: { badge: 'AI', features: ['एजेंट', 'ऑटोमेशन', 'वर्कफ़्लो'] },
    zh: { badge: 'AI', features: ['代理', '自动化', '工作流'] },
    ja: { badge: 'AI', features: ['エージェント', '自動化', 'ワークフロー'] },
  },
};

await connectDB();

for (const [slug, tr] of Object.entries(extra)) {
  const doc = await Product.findOne({ slug });
  if (!doc) { console.log(`Skip ${slug}: not found`); continue; }
  const current = doc.translations || {};
  for (const [locale, data] of Object.entries(tr)) {
    current[locale] = { ...(current[locale] || {}), ...data };
  }
  doc.translations = current;
  await doc.save();
  console.log(`Updated ${slug}`);
}

console.log('Done.');
process.exit(0);
