const mongoose = require('mongoose');

const cropLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: [true, 'Action type is required'],
    enum: ['crop_recommendation', 'yield_prediction', 'crop_options', 'crop_statistics'],
    index: true
  },
  inputData: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  outputData: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  success: {
    type: Boolean,
    required: true,
    default: true
  },
  errorMessage: {
    type: String,
    trim: true
  },
  responseTime: {
    type: Number, // in milliseconds
    required: true
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  },
  location: {
    district: String,
    state: String,
    country: String
  },
  modelInfo: {
    version: String,
    algorithm: String,
    accuracy: Number
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
cropLogSchema.index({ userId: 1, createdAt: -1 });
cropLogSchema.index({ action: 1, createdAt: -1 });
cropLogSchema.index({ success: 1, createdAt: -1 });
cropLogSchema.index({ createdAt: -1 });

// Virtual for formatted date
cropLogSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

module.exports = mongoose.model('CropLog', cropLogSchema);
