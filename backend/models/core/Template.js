import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true },
    category: { type: String, default: 'General' },
    description: { type: String, default: '' },

    icon: { type: String, default: '📄' },
    color: { type: String, default: '#22C79A' },
    image: { type: String, default: '' },
    thumbnail: { type: String, default: '' },

    defaultSections: { type: [String], default: [] },
    availableSections: { type: [String], default: [] },
    sampleContent: { type: mongoose.Schema.Types.Mixed, default: {} },

    theme: {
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

    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published', index: true },
    planRequired: { type: String, default: 'free' },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Template = mongoose.model('Template', templateSchema);
