import { connectDB } from './config/db.js';
import { Plan } from './models/core/Plan.js';

const planTranslations = {
  'builder-free': {
    hi: { name: 'मुफ़्त', description: 'बिल्डर मुफ़्त टियर' },
    zh: { name: '免费', description: 'Builder 免费版' },
    ja: { name: '無料', description: 'Builder 無料プラン' },
  },
  'builder-pro': {
    hi: { name: 'प्रो', description: 'बिल्डर प्रो' },
    zh: { name: '专业版', description: 'Builder 专业版' },
    ja: { name: 'プロ', description: 'Builder プロ' },
  },
  'builder-business': {
    hi: { name: 'बिज़नेस', description: 'बिल्डर बिज़नेस' },
    zh: { name: '商业版', description: 'Builder 商业版' },
    ja: { name: 'ビジネス', description: 'Builder ビジネス' },
  },
  'hrms-starter': {
    hi: { name: 'स्टार्टर', description: 'HRMS स्टार्टर' },
    zh: { name: '入门版', description: 'HRMS 入门版' },
    ja: { name: 'スターター', description: 'HRMS スターター' },
  },
  'hrms-pro': {
    hi: { name: 'प्रो', description: 'HRMS प्रो' },
    zh: { name: '专业版', description: 'HRMS 专业版' },
    ja: { name: 'プロ', description: 'HRMS プロ' },
  },
  'jira-starter': {
    hi: { name: 'स्टार्टर', description: 'Jira स्टार्टर' },
    zh: { name: '入门版', description: 'Jira 入门版' },
    ja: { name: 'スターター', description: 'Jira スターター' },
  },
  'jira-pro': {
    hi: { name: 'प्रो', description: 'Jira प्रो' },
    zh: { name: '专业版', description: 'Jira 专业版' },
    ja: { name: 'プロ', description: 'Jira プロ' },
  },
  'follow-starter': {
    hi: { name: 'स्टार्टर', description: 'Follow स्टार्टर' },
    zh: { name: '入门版', description: 'Follow 入门版' },
    ja: { name: 'スターター', description: 'Follow スターター' },
  },
  'leadreachxpro-free': {
    hi: { name: 'मुफ़्त', description: 'मुफ़्त टियर' },
    zh: { name: '免费', description: '免费版' },
    ja: { name: '無料', description: '無料プラン' },
  },
  'hrms-starter-yearly': {
    hi: { name: 'स्टार्टर (वार्षिक)', description: 'HRMS स्टार्टर — वार्षिक बिलिंग', features: ['25 कर्मचारियों तक', 'उपस्थिति', 'पेरोल'] },
    zh: { name: '入门版（年付）', description: 'HRMS 入门版 — 按年计费', features: ['最多 25 名员工', '考勤', '薪资'] },
    ja: { name: 'スターター（年額）', description: 'HRMS スターター — 年額請求', features: ['最大25名', '勤怠', '給与'] },
  },
  'hrms-pro-yearly': {
    hi: { name: 'प्रो (वार्षिक)', description: 'HRMS प्रो — वार्षिक बिलिंग', features: ['असीमित कर्मचारी', 'उन्नत विश्लेषण', 'प्राथमिकता सहायता'] },
    zh: { name: '专业版（年付）', description: 'HRMS 专业版 — 按年计费', features: ['无限员工', '高级分析', '优先支持'] },
    ja: { name: 'プロ（年額）', description: 'HRMS プロ — 年額請求', features: ['無制限の従業員', '高度な分析', '優先サポート'] },
  },
  'jira-starter-yearly': {
    hi: { name: 'स्टार्टर (वार्षिक)', description: 'Jira स्टार्टर — वार्षिक बिलिंग', features: ['10 प्रोजेक्ट तक', 'टीम बोर्ड', 'बेसिक रिपोर्ट'] },
    zh: { name: '入门版（年付）', description: 'Jira 入门版 — 按年计费', features: ['最多 10 个项目', '团队看板', '基础报告'] },
    ja: { name: 'スターター（年額）', description: 'Jira スターター — 年額請求', features: ['最大10プロジェクト', 'チームボード', '基本レポート'] },
  },
  'jira-pro-yearly': {
    hi: { name: 'प्रो (वार्षिक)', description: 'Jira प्रो — वार्षिक बिलिंग', features: ['असीमित प्रोजेक्ट', 'स्प्रिंट + बैकलॉग', 'उन्नत विश्लेषण'] },
    zh: { name: '专业版（年付）', description: 'Jira 专业版 — 按年计费', features: ['无限项目', '冲刺 + 待办', '高级分析'] },
    ja: { name: 'プロ（年額）', description: 'Jira プロ — 年額請求', features: ['無制限プロジェクト', 'スプリント + バックログ', '高度な分析'] },
  },
  'follow-starter-yearly': {
    hi: { name: 'स्टार्टर (वार्षिक)', description: 'Follow स्टार्टर — वार्षिक बिलिंग', features: ['500 लीड्स तक', 'फॉलो-अप रिमाइंडर', 'बेसिक रिपोर्ट'] },
    zh: { name: '入门版（年付）', description: 'Follow 入门版 — 按年计费', features: ['最多 500 条线索', '跟进提醒', '基础报告'] },
    ja: { name: 'スターター（年額）', description: 'Follow スターター — 年額請求', features: ['最大500リード', 'フォローアップリマインダー', '基本レポート'] },
  },
  'builder-pro-yearly': {
    hi: { name: 'प्रो (वार्षिक)', description: 'बिल्डर प्रो — वार्षिक बिलिंग', features: ['असीमित साइटें', 'कस्टम डोमेन', 'ब्रांडिंग हटाएं'] },
    zh: { name: '专业版（年付）', description: 'Builder 专业版 — 按年计费', features: ['无限网站', '自定义域名', '移除品牌'] },
    ja: { name: 'プロ（年額）', description: 'Builder プロ — 年額請求', features: ['無制限サイト', 'カスタムドメイン', 'ブランディング削除'] },
  },
  'builder-business-yearly': {
    hi: { name: 'बिज़नेस (वार्षिक)', description: 'बिल्डर बिज़नेस — वार्षिक बिलिंग', features: ['प्रो में सब कुछ', 'प्राथमिकता सहायता', 'उन्नत विश्लेषण'] },
    zh: { name: '商业版（年付）', description: 'Builder 商业版 — 按年计费', features: ['专业版所有内容', '优先支持', '高级分析'] },
    ja: { name: 'ビジネス（年額）', description: 'Builder ビジネス — 年額請求', features: ['プロのすべて', '優先サポート', '高度な分析'] },
  },
};

await connectDB();

for (const [slug, tr] of Object.entries(planTranslations)) {
  const r = await Plan.updateOne({ slug }, { $set: { translations: tr } });
  console.log(`Plan ${slug}: ${r.modifiedCount ? 'updated' : 'not found'}`);
}

console.log('\nDone.');
process.exit(0);
