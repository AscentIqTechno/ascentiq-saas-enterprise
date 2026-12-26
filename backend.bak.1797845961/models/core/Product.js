import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'development',
  'marketplace',
  'standalone',
  'ai',
  'business',
];

export const PRODUCT_TYPES = [
  'saas',          // in-app SaaS (HRMS, Jira, Builder)
  'standalone',    // one-off tool (URL shortener, QR)
  'external',      // external link (LeadReachXPro)
  'ai-agent',      // AI-powered app
];

export const PRODUCT_STATUS = [
  'available',
  'beta',
  'soon',
  'deprecated',
  'archived',
];

const productSchema = new mongoose.Schema(
  {
    // ── Identity ──
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true },
    shortName: { type: String, default: '' },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },

    // ── Categorization ──
    category: { type: String, enum: PRODUCT_CATEGORIES, required: true, index: true },
    subcategory: { type: String, default: '', index: true },
    tags: { type: [String], default: [], index: true },

    // ── Type ──
    type: { type: String, enum: PRODUCT_TYPES, default: 'saas', index: true },
    appSlug: { type: String, default: null, index: true },

    // ── Presentation ──
    icon: { type: String, default: '📦' },
    color: { type: String, default: '#22C79A' },
    coverImage: { type: String, default: '' },
    badge: { type: String, default: '' },
    features: { type: [String], default: [] },

    // ── Behavior ──
    status: { type: String, enum: PRODUCT_STATUS, default: 'available', index: true },
    href: { type: String, default: '' },
    external: { type: Boolean, default: false },

    // ── Pricing ──
    pricingLabel: { type: String, default: '' },
    startingPrice: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    planSlugs: { type: [String], default: [] },

    // ── Display ──
    sortOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublic: { type: Boolean, default: true, index: true },
    isActive: { type: Boolean, default: true, index: true },

    // ── Flexible extra data ──
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    translations: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, isActive: 1, isPublic: 1, sortOrder: 1 });
productSchema.index({ isFeatured: 1, isActive: 1, sortOrder: 1 });

export const Product = mongoose.model('Product', productSchema);
