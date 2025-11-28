const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Equipment name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Equipment description is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Equipment category is required'],
    enum: ['tractor', 'harvester', 'plowing', 'seeding', 'irrigation', 'other'],
    default: 'other'
  },
  brand: {
    type: String,
    trim: true
  },
  model: {
    type: String,
    trim: true
  },
  year: {
    type: Number,
    min: [1900, 'Year must be valid']
  },
  condition: {
    type: String,
    required: [true, 'Equipment condition is required'],
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Owner is required']
  },
  location: {
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    zipCode: {
      type: String,
      required: [true, 'Zip code is required'],
      trim: true
    }
  },
  pricing: {
    hourly: {
      type: Number,
      min: [0, 'Hourly rate must be positive']
    },
    daily: {
      type: Number,
      min: [0, 'Daily rate must be positive']
    },
    weekly: {
      type: Number,
      min: [0, 'Weekly rate must be positive']
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  images: [{
    url: String,
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  specifications: {
    power: String,
    weight: String,
    dimensions: String,
    fuelType: {
      type: String,
      enum: ['diesel', 'petrol', 'electric', 'hybrid', 'other']
    }
  },
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    availableDates: [{
      from: Date,
      to: Date
    }]
  },
  operatorRequired: {
    type: Boolean,
    default: false
  },
  deliveryAvailable: {
    type: Boolean,
    default: false
  },
  deliveryRadius: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  views: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'rented', 'maintenance', 'inactive'],
    default: 'active'
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for search optimization
equipmentSchema.index({ category: 1, 'availability.isAvailable': 1 });
equipmentSchema.index({ 'location.city': 1, 'location.state': 1 });
equipmentSchema.index({ owner: 1 });

// Method to increment views
equipmentSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

module.exports = mongoose.model('Equipment', equipmentSchema);
