import mongoose from 'mongoose';
import { ALL_APP_SLUGS } from '../../config/constants.js';

const appSchema = new mongoose.Schema(
  {
    slug: { type: String, enum: ALL_APP_SLUGS, required: true, unique: true, index: true },
    name: { type: String, required: true },
    shortName: { type: String, default: '' },
    description: { type: String, default: '' },

    icon: { type: String, default: '📱' },
    color: { type: String, default: '#22C79A' },

    status: { type: String, enum: ['live', 'soon', 'external'], default: 'live', index: true },
    externalUrl: { type: String, default: '' },
    adminPath: { type: String, default: '' },
    userPath: { type: String, default: '' },

    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const App = mongoose.model('App', appSchema);
