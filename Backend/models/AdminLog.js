const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: [true, 'Action type is required'],
    enum: [
      'user_ban', 'user_unban', 'user_view', 'user_delete',
      'land_approve', 'land_reject', 'land_delete', 'land_view',
      'equipment_approve', 'equipment_reject', 'equipment_delete', 'equipment_view',
      'crop_log_view', 'dashboard_view', 'settings_update'
    ],
    index: true
  },
  targetType: {
    type: String,
    required: true,
    enum: ['user', 'land', 'equipment', 'crop_log', 'dashboard', 'settings']
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false // Not all actions have a specific target ID
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
adminLogSchema.index({ adminId: 1, createdAt: -1 });
adminLogSchema.index({ action: 1, createdAt: -1 });
adminLogSchema.index({ targetType: 1, createdAt: -1 });
adminLogSchema.index({ createdAt: -1 });

// Virtual for formatted date
adminLogSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

module.exports = mongoose.model('AdminLog', adminLogSchema);
