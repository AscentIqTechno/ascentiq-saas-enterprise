import mongoose from 'mongoose';

const translationSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', index: true },
  entityType: { type: String, required: true, enum: ['cms', 'product', 'tenant', 'ui'] },
  entityId: { type: String, required: true, index: true },
  field: { type: String, required: true },
  locale: { type: String, required: true, enum: ['en', 'zh', 'ja', 'hi'] },
  text: { type: String, required: true },
  sourceText: { type: String },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

translationSchema.index({ tenantId: 1, entityType: 1, entityId: 1, field: 1, locale: 1 }, { unique: true });

export default mongoose.model('Translation', translationSchema);
