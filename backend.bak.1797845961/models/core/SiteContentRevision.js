import mongoose from 'mongoose';

const revisionSchema = new mongoose.Schema(
  {
    contentKey: { type: String, required: true, index: true },
    locale: { type: String, default: 'en' },
    version: { type: Number, required: true },

    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    seo: { type: mongoose.Schema.Types.Mixed, default: {} },

    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, default: '' },

    isCurrent: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

revisionSchema.index({ contentKey: 1, version: -1 });

export const SiteContentRevision = mongoose.model('SiteContentRevision', revisionSchema);
