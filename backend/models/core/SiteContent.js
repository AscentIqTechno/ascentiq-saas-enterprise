import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, default: '' },
    type: { type: String, default: 'content' },
    visible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const seoSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    keywords: { type: [String], default: [] },
    ogImage: { type: String, default: '' },
    ogTitle: { type: String, default: '' },
    ogDescription: { type: String, default: '' },
    twitterCard: { type: String, default: 'summary_large_image' },
    canonical: { type: String, default: '' },
    robots: { type: String, default: 'index,follow' },
  },
  { _id: false }
);

const snapshotSchema = new mongoose.Schema(
  {
    // Homepage fields
    brand: { type: mongoose.Schema.Types.Mixed, default: {} },
    nav: { type: mongoose.Schema.Types.Mixed, default: {} },
    hero: { type: mongoose.Schema.Types.Mixed, default: {} },
    about: { type: mongoose.Schema.Types.Mixed, default: {} },
    features: { type: mongoose.Schema.Types.Mixed, default: {} },
    faq: { type: mongoose.Schema.Types.Mixed, default: {} },
    contact: { type: mongoose.Schema.Types.Mixed, default: {} },
    cta: { type: mongoose.Schema.Types.Mixed, default: {} },
    footer: { type: mongoose.Schema.Types.Mixed, default: {} },
    sections: { type: [sectionSchema], default: [] },

    // Theme fields (flat storage)
    colors: { type: mongoose.Schema.Types.Mixed, default: {} },
    fonts: { type: mongoose.Schema.Types.Mixed, default: {} },
    radius: { type: String, default: '' },
    spacing: { type: String, default: '' },
    mode: { type: String, default: '' },

    // Catch-all
    extra: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false, minimize: false, strict: false }   // ← allow extra fields
);

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, lowercase: true, trim: true, index: true },
    locale: { type: String, default: 'en', index: true },

    draft: { type: snapshotSchema, default: () => ({}) },
    published: { type: snapshotSchema, default: () => ({}) },
    publishedAt: { type: Date, default: null, index: true },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    isPublished: { type: Boolean, default: false, index: true },
    version: { type: Number, default: 1 },

    seo: { type: seoSchema, default: () => ({}) },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true, minimize: false }
);

siteContentSchema.index({ key: 1, locale: 1 }, { unique: true });

siteContentSchema.methods.getLive = function () {
  return this.isPublished ? this.published : this.draft;
};

siteContentSchema.methods.publish = async function (byUserId) {
  this.published = JSON.parse(JSON.stringify(this.draft));
  this.publishedAt = new Date();
  this.publishedBy = byUserId;
  this.isPublished = true;
  this.version += 1;
  this.updatedBy = byUserId;
  await this.save();
  return this.published;
};

export const SiteContent = mongoose.model('SiteContent', siteContentSchema);
