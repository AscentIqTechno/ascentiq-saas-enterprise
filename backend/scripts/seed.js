import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/core/User.js';
import { Category } from '../models/core/Category.js';
import { Product } from '../models/core/Product.js';
import { Plan } from '../models/core/Plan.js';
import { SiteContent } from '../models/core/SiteContent.js';
import { SiteContentRevision } from '../models/core/SiteContentRevision.js';
import { PLATFORM_ROLES, CMS_KEYS } from '../config/constants.js';
import { PlatformSetting } from '../models/core/PlatformSetting.js';

const MASTER = { name: 'Master Admin', email: 'ascentiqtechno@gmail.com', password: 'admin123' };

const CATEGORIES = [
  { slug: 'development', name: 'Development', description: 'Team productivity, code, docs, and collaboration.', icon: '��️', color: '#3B82F6', sortOrder: 1, isFeatured: true },
  { slug: 'marketplace', name: 'Marketplace', description: 'Sell online — stores, food, bookings, and more.', icon: '🛒', color: '#F59E0B', sortOrder: 2, isFeatured: true },
  { slug: 'standalone', name: 'Standalone Tools', description: 'One-off tools that just work.', icon: '🧰', color: '#22C79A', sortOrder: 3, isFeatured: true },
  { slug: 'ai', name: 'AI & Agents', description: 'AI-powered chat, agents, writing, and insights.', icon: '��', color: '#8B5CF6', sortOrder: 4, isFeatured: true },
  { slug: 'business', name: 'Business', description: 'Analytics, CRM, and growth tools.', icon: '📈', color: '#EC4899', sortOrder: 5, isFeatured: false },
];

const PRODUCTS = [
  // ── Development ──
  {
    slug: 'ascentiq-hrms', name: 'AscentIQ HRMS', shortName: 'HRMS',
    category: 'development', subcategory: 'People',
    tags: ['hr', 'people', 'attendance', 'payroll'],
    type: 'saas', appSlug: 'ascentiq-hrms',
    tagline: 'People, attendance, and payroll — in one workspace.',
    description: 'Manage employees, departments, attendance, leaves, and payroll from a single dashboard.',
    icon: '👥', color: '#3B82F6', badge: 'Popular',
    features: ['Employee directory', 'Attendance tracking', 'Leave management', 'Payroll'],
    status: 'available', href: '/app/hrms',
    pricingLabel: 'From ₹999/mo', startingPrice: 99900,
    planSlugs: ['hrms-starter', 'hrms-pro'],
    isFeatured: true, sortOrder: 1,
  },
  {
    slug: 'ascentiq-jira', name: 'AscentIQ Jira', shortName: 'Jira',
    category: 'development', subcategory: 'Projects',
    tags: ['projects', 'issues', 'sprints', 'agile'],
    type: 'saas', appSlug: 'ascentiq-jira',
    tagline: 'Projects, issues, sprints, and team boards.',
    description: 'Plan sprints, track issues, and manage project workflows with Kanban and Scrum boards.',
    icon: '📋', color: '#8B5CF6', badge: '',
    features: ['Kanban boards', 'Sprints', 'Issue tracking', 'Roadmaps'],
    status: 'available', href: '/app/jira',
    pricingLabel: 'From ₹499/mo', startingPrice: 49900,
    planSlugs: ['jira-starter', 'jira-pro'],
    isFeatured: true, sortOrder: 2,
  },
  {
    slug: 'ascentiq-chat', name: 'AscentIQ Team Chat', shortName: 'Chat',
    category: 'development', subcategory: 'Communication',
    tags: ['chat', 'team', 'messaging', 'channels'],
    type: 'saas', appSlug: null,
    tagline: 'Team messaging that replaces your WhatsApp chaos.',
    description: 'Channels, DMs, file sharing, and video calls — for teams that need focus.',
    icon: '💬', color: '#10B981', badge: 'New',
    features: ['Channels', 'DMs', 'File sharing', 'Threads'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 3,
  },
  {
    slug: 'ascentiq-wiki', name: 'AscentIQ Wiki', shortName: 'Wiki',
    category: 'development', subcategory: 'Docs',
    tags: ['wiki', 'docs', 'knowledge'],
    type: 'saas', appSlug: null,
    tagline: 'Your team\'s knowledge base — searchable and always current.',
    description: 'Write, organize, and search internal docs, onboarding guides, and team knowledge.',
    icon: '📖', color: '#F59E0B', badge: '',
    features: ['Rich editor', 'Search', 'Permissions', 'Versioning'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 4,
  },
  {
    slug: 'ascentiq-srs', name: 'AscentIQ SRS', shortName: 'Specs',
    category: 'development', subcategory: 'Docs',
    tags: ['srs', 'specs', 'requirements'],
    type: 'saas', appSlug: null,
    tagline: 'Write specs, review, sign off — all in one place.',
    description: 'Structured requirements docs with approval workflows for engineering teams.',
    icon: '📝', color: '#6366F1', badge: '',
    features: ['Templates', 'Approval flows', 'Revisions'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 5,
  },

  // ── Marketplace ──
  {
    slug: 'ecommerce', name: 'AscentIQ E-commerce', shortName: 'E-commerce',
    category: 'marketplace', subcategory: 'Store',
    tags: ['ecommerce', 'store', 'products', 'checkout'],
    type: 'saas', appSlug: null,
    tagline: 'Sell anything online — products, digital, services.',
    description: 'Launch an online store with product catalog, cart, checkout, and payments.',
    icon: '🛒', color: '#F59E0B', badge: 'Coming Soon',
    features: ['Product catalog', 'Cart & checkout', 'Payments', 'Order tracking'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: true, sortOrder: 1,
  },
  {
    slug: 'food-order', name: 'AscentIQ Food', shortName: 'Food',
    category: 'marketplace', subcategory: 'Food',
    tags: ['food', 'restaurant', 'order', 'delivery'],
    type: 'saas', appSlug: null,
    tagline: 'Restaurant ordering — menu, cart, delivery.',
    description: 'Let customers order food online — dine-in, takeaway, or delivery.',
    icon: '🍔', color: '#EF4444', badge: 'Coming Soon',
    features: ['Menu builder', 'Order management', 'Delivery zones'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 2,
  },
  {
    slug: 'booking', name: 'AscentIQ Booking', shortName: 'Booking',
    category: 'marketplace', subcategory: 'Services',
    tags: ['booking', 'appointments', 'scheduling'],
    type: 'saas', appSlug: null,
    tagline: 'Let customers book your services online.',
    description: 'Appointment scheduling, calendar sync, and payment collection.',
    icon: '📅', color: '#8B5CF6', badge: 'Coming Soon',
    features: ['Calendar', 'Reminders', 'Payments'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 3,
  },

  // ── Standalone Tools ──
  {
    slug: 'builder', name: 'AscentIQ Builder', shortName: 'Builder',
    category: 'standalone', subcategory: 'Websites',
    tags: ['builder', 'website', 'landing'],
    type: 'saas', appSlug: 'builder',
    tagline: 'Build any website in minutes — no code.',
    description: 'Business sites, portfolios, stores, and landing pages — exportable React code.',
    icon: '🌐', color: '#22C79A', badge: 'Core',
    features: ['Drag-drop editor', 'Templates', 'Export React', 'Custom domain'],
    status: 'available', href: '/app/builder',
    pricingLabel: 'Free', startingPrice: 0,
    planSlugs: ['builder-free', 'builder-pro', 'builder-business'],
    isFeatured: true, sortOrder: 1,
  },
  {
    slug: 'link-in-bio', name: 'AscentIQ Bio Link', shortName: 'Bio Link',
    category: 'standalone', subcategory: 'Social',
    tags: ['bio', 'links', 'social'],
    type: 'standalone', appSlug: null,
    tagline: 'One link for everything you do.',
    description: 'Beautiful bio link pages with analytics and custom domains.',
    icon: '🔗', color: '#EC4899', badge: 'Coming Soon',
    features: ['Custom themes', 'Analytics', 'Custom domain'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 2,
  },
  {
    slug: 'url-shortener', name: 'AscentIQ Short', shortName: 'URL Short',
    category: 'standalone', subcategory: 'Utilities',
    tags: ['url', 'shortener', 'links'],
    type: 'standalone', appSlug: null,
    tagline: 'Short links with real-time click analytics.',
    description: 'Shorten URLs, track clicks, and manage branded short domains.',
    icon: '⚡', color: '#F97316', badge: 'Coming Soon',
    features: ['Custom slugs', 'Click tracking', 'QR codes'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 3,
  },

  // ── AI ──
  {
    slug: 'ascentiq-chat-ai', name: 'AscentIQ AI Chat', shortName: 'AI Chat',
    category: 'ai', subcategory: 'Assistant',
    tags: ['ai', 'chat', 'assistant', 'gpt'],
    type: 'ai-agent', appSlug: null,
    tagline: 'Your AI assistant — trained on your business.',
    description: 'Chat with an AI that knows your data, docs, and workflows.',
    icon: '🤖', color: '#8B5CF6', badge: 'Coming Soon',
    features: ['Context-aware', 'Custom knowledge', 'Multi-modal'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: true, sortOrder: 1,
  },
  {
    slug: 'ascentiq-agents', name: 'AscentIQ Agents', shortName: 'Agents',
    category: 'ai', subcategory: 'Automation',
    tags: ['ai', 'agents', 'automation', 'workflow'],
    type: 'ai-agent', appSlug: null,
    tagline: 'Autonomous agents that do your busywork.',
    description: 'Build AI agents that handle research, outreach, and workflows automatically.',
    icon: '🧠', color: '#6366F1', badge: 'Coming Soon',
    features: ['Visual builder', 'Tool use', 'Scheduling'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 2,
  },
  {
    slug: 'analytics', name: 'AscentIQ Analytics', shortName: 'Analytics',
    category: 'ai', subcategory: 'Insights',
    tags: ['analytics', 'insights', 'tracking'],
    type: 'saas', appSlug: null,
    tagline: 'Privacy-first analytics with AI insights.',
    description: 'Track visitors, conversions, and revenue — with AI-generated insights.',
    icon: '📈', color: '#10B981', badge: 'Coming Soon',
    features: ['Real-time', 'AI insights', 'Privacy-first'],
    status: 'soon', href: '#',
    pricingLabel: 'Coming Soon', startingPrice: 0,
    planSlugs: [],
    isFeatured: false, sortOrder: 3,
  },

  // ── Business ──
  {
    slug: 'ascentiq-follow', name: 'AscentIQ Follow', shortName: 'Follow',
    category: 'business', subcategory: 'CRM',
    tags: ['crm', 'leads', 'sales'],
    type: 'saas', appSlug: 'ascentiq-follow',
    tagline: 'Capture leads, close deals.',
    description: 'CRM with lead capture, pipeline, follow-ups, and reminders.',
    icon: '📊', color: '#F59E0B', badge: '',
    features: ['Leads', 'Pipeline', 'Follow-ups', 'Reminders'],
    status: 'available', href: '/app/follow',
    pricingLabel: 'From ₹999/mo', startingPrice: 99900,
    planSlugs: ['follow-starter'],
    isFeatured: false, sortOrder: 1,
  },
  {
    slug: 'leadreachxpro', name: 'LeadReachXPro', shortName: 'LeadReach',
    category: 'business', subcategory: 'Outreach',
    tags: ['crm', 'outreach', 'leads', 'external'],
    type: 'external', appSlug: null,
    tagline: 'Outreach, leads, and pipeline — powered.',
    description: 'External CRM & outreach tool for high-volume sales teams.',
    icon: '🎯', color: '#3B82F6', badge: 'External',
    features: ['Lead enrichment', 'Sequences', 'Analytics'],
    status: 'available', href: 'https://leadreachxpro.com', external: true,
    pricingLabel: 'From ₹999/mo', startingPrice: 99900,
    planSlugs: [],
    isFeatured: false, sortOrder: 2,
  },
];

const PLANS = [
  { slug: 'builder-free',     productSlug: 'builder',       name: 'Free',     price: 0,      interval: 'month', limits: { sites: 1, products: 100, storageMb: 500, teamMembers: 1 }, sortOrder: 1 },
  { slug: 'builder-pro',      productSlug: 'builder',       name: 'Pro',      price: 49900,  interval: 'month', isPopular: true, limits: { sites: 5, products: 1000, storageMb: 5000, teamMembers: 5 }, sortOrder: 2 },
  { slug: 'builder-business', productSlug: 'builder',       name: 'Business', price: 149900, interval: 'month', limits: { sites: 25, products: -1, storageMb: 25000, teamMembers: 25 }, sortOrder: 3 },
  { slug: 'hrms-starter',     productSlug: 'ascentiq-hrms', name: 'Starter',  price: 99900,  interval: 'month', limits: { teamMembers: 10 }, sortOrder: 1 },
  { slug: 'hrms-pro',         productSlug: 'ascentiq-hrms', name: 'Pro',      price: 299900, interval: 'month', isPopular: true, limits: { teamMembers: 100 }, sortOrder: 2 },
  { slug: 'jira-starter',     productSlug: 'ascentiq-jira', name: 'Starter',  price: 49900,  interval: 'month', limits: { teamMembers: 10 }, sortOrder: 1 },
  { slug: 'jira-pro',         productSlug: 'ascentiq-jira', name: 'Pro',      price: 149900, interval: 'month', limits: { teamMembers: 50 }, sortOrder: 2 },
  { slug: 'follow-starter',   productSlug: 'ascentiq-follow', name: 'Starter', price: 99900, interval: 'month', limits: { teamMembers: 5 }, sortOrder: 1 },
];

const HOMEPAGE = {
  brand: { name: 'AscentIQ', shortName: 'AscentIQ', tagline: 'COMPLETE IT HUB SOLUTION', logo: '' },
  nav: {
    links: [
      { label: 'Home', href: '#home', active: true },
      { label: 'Platform', href: '#about' },
      { label: 'Products', href: '#products' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  hero: {
    slides: [
      {
        title: 'Build anything online.\nOne platform. Zero code.',
        subtitle: 'Launch websites, manage teams, track projects, and grow leads — from one login.',
        cta: { label: 'Start Free', href: '/signup' },
        secondaryCta: { label: 'Explore Products', href: '#products' },
      },
    ],
  },
  about: {
    tag: 'THE PLATFORM',
    title: 'One Workspace. Endless Possibilities.',
    paragraphs: [
      'AscentIQ Hub is a unified workspace for entrepreneurs, small businesses, and enterprises.',
      'Build websites, manage HR, track projects, and grow leads from a single dashboard.',
    ],
    highlights: ['Launch in Minutes', 'No Code Required', 'One Dashboard', 'Cancel Anytime'],
  },
  features: {
    tag: 'PLATFORM FEATURES',
    title: 'Everything you need, nothing you don\'t',
    items: [
      { icon: '🌐', title: 'Website Builder', description: 'Build sites in minutes.' },
      { icon: '👥', title: 'HRMS', description: 'Manage people, attendance, payroll.' },
      { icon: '📋', title: 'Project Tracking', description: 'Projects, issues, sprints, boards.' },
      { icon: '📊', title: 'CRM & Follow', description: 'Track leads and close deals.' },
    ],
  },
  products: { tag: 'OUR PRODUCTS', title: 'Built by AscentIQ', items: [] },
  teams: {
    tag: 'PRICING',
    title: 'Simple, transparent plans',
    members: [
      { name: 'Free', role: '₹0', bio: 'Perfect for personal projects.' },
      { name: 'Pro', role: '₹499/mo', bio: 'For growing businesses.' },
      { name: 'Business', role: '₹1,499/mo', bio: 'For teams and agencies.' },
    ],
  },
  faq: {
    tag: 'FAQ',
    title: 'Frequently Asked Questions',
    items: [
      { q: 'Do I need to code?', a: 'Not at all. Answer a few questions and you\'re online.' },
      { q: 'Can I use my own domain?', a: 'Yes, on Pro plans and above.' },
      { q: 'Can I cancel anytime?', a: 'Yes. No lock-in, no questions.' },
    ],
  },
  contact: {
    tag: 'GET STARTED',
    title: 'Ready to launch?',
    ctaText: 'Tell us about your business — we\'ll help you get online.',
    details: { email: 'hello@ascentiq.com', phone: '+91 98765 43210', address: 'Bangalore, India' },
    form: { fields: ['Name', 'Email', 'Business Name', 'Message'], submitLabel: 'Send Message' },
  },
  footer: {
    copyright: `© ${new Date().getFullYear()} AscentIQ. All rights reserved.`,
    links: [
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
      { label: 'Support', href: '#' },
    ],
  },
  theme: {
    colors: { primary: '#22C79A', primaryHover: '#1AAA85', dark: '#1A1F2E', text: '#FFFFFF', bg: '#FFFFFF' },
    fonts: { heading: 'Poppins, sans-serif', body: 'Inter, sans-serif' },
    radius: '10px',
  },
};

async function seed() {
  try {
    console.log('\n🔌 Connecting to MongoDB...');
    await mongoose.connect(env.mongoUri);
    console.log('✅ Connected\n');

    // ── Master admin ──
    console.log('👤 Master admin...');
    let master = await User.findOne({ email: MASTER.email });
    if (master) {
      if (master.platformRole !== PLATFORM_ROLES.MASTER) {
        master.platformRole = PLATFORM_ROLES.MASTER;
        master.isActive = true;
        master.emailVerified = true;
        await master.save();
        console.log('   ⚡ Promoted existing user to master');
      } else {
        console.log('   ✓ Already exists');
      }
    } else {
      master = await User.create({
        name: MASTER.name,
        email: MASTER.email,
        passwordHash: MASTER.password,
        platformRole: PLATFORM_ROLES.MASTER,
        emailVerified: true,
        plan: 'enterprise',
      });
      console.log(`   ✓ Created: ${MASTER.email} / ${MASTER.password}`);
    }

    // ── Categories ──
    console.log('\n📂 Categories...');
    for (const c of CATEGORIES) {
      await Category.findOneAndUpdate(
        { slug: c.slug },
        { ...c, isActive: true, isPublic: true },
        { upsert: true, new: true }
      );
      console.log(`   ✓ ${c.slug}`);
    }

    // ── Products ──
    console.log('\n📦 Products...');
    for (const p of PRODUCTS) {
      await Product.findOneAndUpdate(
        { slug: p.slug },
        { ...p, isActive: true, isPublic: true },
        { upsert: true, new: true }
      );
      console.log(`   ✓ ${p.slug.padEnd(22)} [${p.category}/${p.type}] ${p.status}`);
    }

    // ── Cleanup legacy products ──
    const LEGACY_SLUGS = ['website-builder'];
    const removed = await Product.deleteMany({ slug: { $in: LEGACY_SLUGS } });
    if (removed.deletedCount) console.log(`\n   🧹 Removed legacy: ${LEGACY_SLUGS.join(', ')}`);

    // ── Plans ──
    console.log('\n💳 Plans...');
    for (const p of PLANS) {
      await Plan.findOneAndUpdate(
        { slug: p.slug },
        { ...p, currency: 'INR', isActive: true },
        { upsert: true, new: true }
      );
      console.log(`   ✓ ${p.slug.padEnd(22)} ₹${(p.price / 100).toFixed(0)}/${p.interval}`);
    }

    // ── Homepage CMS ──
    console.log('\n📝 Homepage CMS...');
    let content = await SiteContent.findOne({ key: CMS_KEYS.HOMEPAGE, locale: 'en' });
    if (!content) {
      content = await SiteContent.create({
        key: CMS_KEYS.HOMEPAGE,
        locale: 'en',
        draft: HOMEPAGE,
        published: HOMEPAGE,
        isPublished: true,
        publishedAt: new Date(),
        publishedBy: master._id,
        createdBy: master._id,
        updatedBy: master._id,
        version: 1,
        seo: {
          title: 'AscentIQ — Complete IT Hub',
          description: 'Build websites, manage teams, track projects, and grow leads from one platform.',
          ogImage: '/og-home.png',
        },
      });
      await SiteContentRevision.create({
        contentKey: CMS_KEYS.HOMEPAGE,
        locale: 'en',
        version: 1,
        snapshot: HOMEPAGE,
        seo: content.seo,
        publishedBy: master._id,
        message: 'Initial homepage',
        isCurrent: true,
      });
      console.log('   ✓ homepage v1');
    } else {
      console.log('   ✓ Already exists');
    }

    // ── Platform Settings ──
    console.log('\nPlatform Settings...');
    await PlatformSetting.findOneAndUpdate(
      { key: 'platform' },
      {
        $setOnInsert: {
          key: 'platform',
          subscriptionsEnabled: true,
          freeModeAllApps: false,
          allowTrials: true,
          defaultTrialDays: 14,
          signupOpen: true,
          maintenanceMode: false,
        },
      },
      { upsert: true, new: true }
    );
    console.log('   ✓ platform settings');

    // ── Summary ──
    console.log('\n════════════════════════════════════');
    console.log('  SEED COMPLETE');
    console.log('════════════════════════════════════\n');
    console.log('🔑 Master:');
    console.log(`   ${MASTER.email} / ${MASTER.password}`);
    console.log('');
    console.log('📊 Counts:');
    console.log(`   Categories: ${await Category.countDocuments()}`);
    console.log(`   Products:   ${await Product.countDocuments()}`);
    console.log(`   Plans:      ${await Plan.countDocuments()}`);
    console.log('');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Seed failed:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

seed();
