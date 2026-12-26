import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    icon: { type: String, default: '📦' },
    color: { type: String, default: '#22C79A' },
    coverImage: { type: String, default: '' },

    isActive: { type: Boolean, default: true, index: true },
    isPublic: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },

    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    translations: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1, isPublic: 1, sortOrder: 1 });

export const Category = mongoose.model('Category', categorySchema);
