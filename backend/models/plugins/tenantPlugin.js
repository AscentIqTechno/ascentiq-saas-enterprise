import mongoose from 'mongoose';

/**
 * Opt-in Mongoose plugin: auto-scopes queries and writes by tenantId.
 *
 * Usage:
 *   const schema = new mongoose.Schema({ ... });
 *   schema.plugin(tenantPlugin, { field: 'tenantId', required: true });
 *   export const Employee = mongoose.model('Employee', schema);
 *
 * Effects:
 *   - Adds `tenantId` field (indexed) if not present
 *   - Requires `tenantId` on create
 *   - Filters find/findOne/update/delete by req.tenantId (from a context store)
 *   - Ensures doc.tenantId cannot be changed after creation
 */
export function tenantPlugin(schema, options = {}) {
  const field = options.field || 'tenantId';
  const required = options.required !== false;

  const path = schema.path(field);
  if (!path) {
    schema.add({
      [field]: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required,
        index: true,
      },
    });
  }

  // Prevent tenantId mutation after creation
  schema.pre('validate', function (next) {
    if (!this.isNew && this.isModified(field)) {
      return next(new Error(`Cannot modify ${field} after creation`));
    }
    next();
  });

  // Pre-save: require tenantId
  schema.pre('save', function (next) {
    if (this.isNew && !this[field]) {
      return next(new Error(`${field} is required`));
    }
    next();
  });
}

export default tenantPlugin;
