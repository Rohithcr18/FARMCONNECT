const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema({
  // Basic User Info (extending existing User model)
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  phone: {
    type: String,
    required: true
  },
  
  // Farmer-Specific Details
  farmDetails: {
    farmName: {
      type: String,
      required: true
    },
    farmSize: {
      type: Number, // in acres
      required: true
    },
    location: {
      address: String,
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      },
      district: String,
      state: String,
      pincode: String
    },
    soilType: {
      type: String,
      enum: ['clay', 'sandy', 'loamy', 'silt', 'peaty', 'chalky'],
      required: true
    },
    irrigationType: {
      type: String,
      enum: ['drip', 'sprinkler', 'flood', 'furrow', 'rainfed'],
      default: 'rainfed'
    },
    waterSource: {
      type: [String],
      enum: ['borewell', 'canal', 'river', 'pond', 'rainwater'],
      default: ['rainwater']
    }
  },

  // Farm Boundaries (Polygon coordinates for map)
  farmBoundaries: [{
    name: String,
    coordinates: [[Number]], // Array of [lng, lat] pairs for polygon
    area: Number, // in acres
    cropType: String,
    soilHealth: {
      ph: Number,
      nitrogen: Number,
      phosphorus: Number,
      potassium: Number,
      organicMatter: Number
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  }],

  // Crops & Farming History
  cropsGrown: [{
    cropName: String,
    variety: String,
    season: {
      type: String,
      enum: ['kharif', 'rabi', 'zaid', 'perennial']
    },
    plantingDate: Date,
    harvestDate: Date,
    area: Number, // in acres
    yield: Number, // in quintals
    year: Number
  }],

  // User Preferences
  preferences: {
    language: {
      type: String,
      enum: ['english', 'hindi', 'tamil', 'telugu', 'kannada', 'marathi'],
      default: 'english'
    },
    notifications: {
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      email: { type: Boolean, default: false }
    },
    units: {
      area: { type: String, enum: ['acres', 'hectares'], default: 'acres' },
      temperature: { type: String, enum: ['celsius', 'fahrenheit'], default: 'celsius' }
    }
  },

  // AI Recommendations History
  aiRecommendations: [{
    type: {
      type: String,
      enum: ['crop', 'fertilizer', 'pesticide', 'irrigation', 'harvest']
    },
    recommendation: String,
    confidence: Number,
    factors: [String],
    implemented: { type: Boolean, default: false },
    feedback: {
      rating: Number,
      comment: String
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Subscription & Plan
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium'],
      default: 'free'
    },
    startDate: Date,
    endDate: Date,
    features: [String]
  },

  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better performance
farmerSchema.index({ email: 1 });
farmerSchema.index({ 'farmDetails.location.coordinates': '2dsphere' });
farmerSchema.index({ 'farmDetails.district': 1, 'farmDetails.state': 1 });

// Update the updatedAt field before saving
farmerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for farm location
farmerSchema.virtual('farmLocation').get(function() {
  return {
    type: 'Point',
    coordinates: [
      this.farmDetails.location.coordinates.lng,
      this.farmDetails.location.coordinates.lat
    ]
  };
});

module.exports = mongoose.model('Farmer', farmerSchema);
