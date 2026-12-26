import mongoose from 'mongoose';

const themeSchema = new mongoose.Schema(
  {
    colors: {
      primary: { type: String, default: '#22C79A' },
      secondary: { type: String, default: '#1A1F2E' },
      background: { type: String, default: '#FFFFFF' },
      text: { type: String, default: '#1A1F2E' },
      textMuted: { type: String, default: '#6B7280' },
      border: { type: String, default: '#E5E7EB' },
    },
    fonts: {
      heading: { type: String, default: 'Poppins, sans-serif' },
      body: { type: String, default: 'Inter, sans-serif' },
    },
    radius: { type: String, default: '10px' },
    spacing: { type: String, enum: ['compact', 'normal', 'relaxed'], default: 'normal' },
    mode: { type: String, enum: ['light', 'dark', 'auto'], default: 'light' },
  },
  { _id: false }
);

const siteSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null, index: true },

    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, default: 'Untitled Site' },
    description: { type: String, default: '' },

    templateSlug: { type: String, default: null, index: true },
    designTemplate: { type: String, default: 'business-portfolio' },
    framework: { type: String, enum: ['react-vite', 'next-app'], default: 'react-vite' },

    status: { type: String, enum: ['draft', 'generated', 'published', 'archived'], default: 'draft', index: true },
    publishedAt: { type: Date, default: null },

    theme: { type: themeSchema, default: () => ({}) },
    sections: { type: [String], default: [] },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },

    currentVersion: { type: Number, default: 0 },
    lastGeneratedAt: { type: Date, default: null },

    customDomain: { type: String, default: null, index: true, sparse: true },
    previewUrl: { type: String, default: '' },
    deployedUrl: { type: String, default: '' },

    isPublic: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

siteSchema.index({ tenantId: 1, slug: 1 }, { unique: true, sparse: true });
siteSchema.index({ tenantId: 1, isActive: 1, updatedAt: -1 });

export const Site = mongoose.model('Site', siteSchema);
