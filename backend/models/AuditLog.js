const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: ['READ', 'CREATE', 'UPDATE', 'DELETE'],
      required: true,
    },
    resource: {
      type: String,
      trim: true,
    },
    resourceId: {
      type: String,
      trim: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
    },
    ip: String,
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

auditLogSchema.index({ patient: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
