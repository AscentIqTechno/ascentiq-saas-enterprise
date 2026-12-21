import { connectDB } from './config/db.js';
import { SiteContent } from './models/core/SiteContent.js';

const jaContent = {
  brand: {
    name: "AscentIQ Enterprises",
    shortName: "AscentIQ",
    tagline: "究極のSaaSプラットフォーム",
    logo: "https://res.cloudinary.com/dpakax09d/image/upload/v1791054365/ascentiq/tenant-logos/tenant_6abcbc8ac5be20151e1b72e2_1791054363521.jpg",
    logoEmoji: "🚀"
  },
  nav: {
    links: [
      { label: "ホーム", href: "#home", active: true },
      { label: "プラットフォーム", href: "#about" },
      { label: "製品", href: "#products" },
      { label: "料金", href: "#pricing" },
      { label: "よくある質問", href: "#faq" },
      { label: "お問い合わせ", href: "#contact" }
    ]
  },
  hero: {
    slides: [{
      title: "ビジネスを拡大。開発とコマースの統合プラットフォーム。",
      subtitle: "チーム管理、プロジェクト追跡、オンラインストアの開設——すべてを一つの強力なダッシュボードで。",
      cta: { label: "無料で始める", href: "/signup" },
      secondaryCta: { label: "製品を見る", href: "#products" },
      backgroundImage: ""
    }]
  },
  about: {
    tag: "プラットフォーム",
    title: "一つのワークスペース。無限の可能性。",
    paragraphs: [
      "AscentIQ Hubは、起業家、中小企業、大企業のための統合ワークスペースです。",
      "ウェブサイトの構築、人事管理、プロジェクト追跡、リード獲得を一つのダッシュボードから。"
    ],
    highlights: ["数分で起動", "コード不要", "一つのダッシュボード", "いつでも解約可能"]
  },
  features: {
    tag: "プラットフォーム機能",
    title: "必要なものすべて、不要なものは何も",
    items: [
      { icon: "👥", title: "HRMS", description: "人材、勤怠、給与を管理。" },
      { icon: "📋", title: "プロジェクト追跡", description: "プロジェクト、課題、スプリント、ボード。" },
      { icon: "📊", title: "CRM & フォロー", description: "リードを追跡し、商談を成立させる。" }
    ]
  },
  faq: {
    tag: "よくある質問",
    title: "よくある質問",
    items: [
      { q: "コードを書く必要がありますか？", a: "まったく必要ありません。いくつかの質問に答えるだけでオンラインになれます。" },
      { q: "自分のドメインを使えますか？", a: "はい、Proプラン以上で可能です。" },
      { q: "いつでも解約できますか？", a: "はい。縛りも質問もありません。" }
    ]
  },
  contact: {
    tag: "始めましょう",
    title: "起動する準備はできましたか？",
    ctaText: "ビジネスについて教えてください - オンライン化をお手伝いします。",
    details: { email: "hello@ascentiq.com", phone: "+91 98765 43210", address: "Bangalore, India" },
    form: {
      fields: ["名前", "メール", "会社名", "メッセージ"],
      submitLabel: "メッセージを送信"
    }
  },
  cta: {},
  footer: {
    copyright: "© 2026 AscentIQ. All rights reserved.",
    links: [
      { label: "プライバシー", href: "#" },
      { label: "利用規約", href: "#" },
      { label: "サポート", href: "#" }
    ]
  },
  sections: [],
  colors: {},
  fonts: {},
  radius: "",
  spacing: "",
  mode: "",
  extra: {},
  theme: {
    colors: {
      primary: "#10D9A0", primaryHover: "#0BB889", secondary: "#0D1421",
      background: "#FFFFFF", backgroundAlt: "#F8FAFB", text: "#0D1421",
      textMuted: "#64748B", border: "#E5E7EB", accent: "#6366F1"
    },
    fonts: { heading: "Poppins, sans-serif", body: "Inter, sans-serif" },
    radius: "12px", spacing: "normal"
  }
};

await connectDB();
await SiteContent.deleteOne({ key: 'homepage', locale: 'ja' });
const doc = new SiteContent({
  key: 'homepage',
  locale: 'ja',
  draft: jaContent,
  published: jaContent,
  isPublished: true,
  publishedAt: new Date(),
  version: 1,
});
await doc.save();
console.log('✅ Japanese homepage doc created manually');
process.exit(0);
