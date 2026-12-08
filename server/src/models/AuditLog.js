const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      index: true,
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      default: null,
    },
    userRole: {
      type: String,
      default: 'anonymous',
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    resourceType: {
      type: String,
      required: true,
      index: true,
    },
    resourceId: {
      type: String,
      default: '',
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    before: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    after: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    previousHash: {
      type: String,
      default: 'GENESIS',
    },
    entryHash: {
      type: String,
      default: '',
      index: true,
    },
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  }
);

auditLogSchema.index({ clinicId: 1, createdAt: -1 });

// Enforce append-only immutability at the ODM layer
const blockMutation = function () {
  throw new Error('AuditLog is append-only and immutable');
};
auditLogSchema.pre('updateOne', blockMutation);
auditLogSchema.pre('findOneAndUpdate', blockMutation);
auditLogSchema.pre('deleteOne', blockMutation);

module.exports = mongoose.model('AuditLog', auditLogSchema);
