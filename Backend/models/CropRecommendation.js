const mongoose = require('mongoose');

const cropRecommendationSchema = new mongoose.Schema({
  // Farmer Reference
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farmer',
    required: true
  },

  // Input Parameters for AI Model
  inputData: {
    soilData: {
      type: {
        type: String,
        enum: ['clay', 'sandy', 'loamy', 'silt', 'peaty', 'chalky'],
        required: true
      },
      ph: { type: Number, required: true },
      nitrogen: Number, // N content
      phosphorus: Number, // P content
      potassium: Number, // K content
      organicMatter: Number, // percentage
      moisture: Number // percentage
    },
    climateData: {
      avgTemperature: Number,
      avgRainfall: Number,
      avgHumidity: Number,
      season: {
        type: String,
        enum: ['kharif', 'rabi', 'zaid'],
        required: true
      }
    },
    farmData: {
      area: Number, // in acres
      irrigationType: String,
      previousCrop: String,
      farmingExperience: Number // years
    },
    location: {
      coordinates: {
        lat: Number,
        lng: Number
      },
      district: String,
      state: String
    }
  },

  // AI Model Recommendations
  recommendations: [{
    cropName: {
      type: String,
      required: true
    },
    variety: String,
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    expectedYield: {
      value: Number, // quintals per acre
      unit: { type: String, default: 'quintals/acre' }
    },
    profitability: {
      estimatedCost: Number, // per acre
      estimatedRevenue: Number, // per acre
      profitMargin: Number, // percentage
      roi: Number // return on investment percentage
    },
    suitabilityFactors: {
      soilSuitability: { score: Number, reason: String },
      climateSuitability: { score: Number, reason: String },
      waterRequirement: { score: Number, reason: String },
      marketDemand: { score: Number, reason: String }
    },
    growthPeriod: {
      plantingTime: String, // e.g., "June-July"
      harvestTime: String, // e.g., "October-November"
      durationDays: Number
    },
    requirements: {
      waterRequirement: String, // high/medium/low
      fertilizers: [{
        name: String,
        quantity: String,
        timing: String
      }],
      pesticides: [{
        name: String,
        purpose: String,
        timing: String
      }]
    },
    riskFactors: [{
      factor: String,
      severity: { type: String, enum: ['low', 'medium', 'high'] },
      mitigation: String
    }]
  }],

  // Alternative Recommendations
  alternatives: [{
    cropName: String,
    reason: String, // why it's an alternative
    confidence: Number
  }],

  // Model Information
  modelInfo: {
    version: String,
    algorithm: String, // e.g., "Random Forest", "Neural Network"
    trainingDate: Date,
    accuracy: Number, // model accuracy percentage
    datasetSize: Number // number of training samples
  },

  // Farmer Feedback
  feedback: {
    implemented: { type: Boolean, default: false },
    selectedCrop: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    actualYield: Number, // if implemented and harvested
    actualProfit: Number,
    wouldRecommendToOthers: Boolean,
    submittedAt: Date
  },

  // Status & Tracking
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'implemented', 'completed', 'rejected'],
    default: 'pending'
  },
  
  // Seasonal Information
  season: {
    year: { type: Number, required: true },
    season: {
      type: String,
      enum: ['kharif', 'rabi', 'zaid'],
      required: true
    }
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: function() {
      // Recommendations expire after 6 months
      return new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000);
    }
  }
});

// Indexes for efficient queries
cropRecommendationSchema.index({ farmerId: 1, createdAt: -1 });
cropRecommendationSchema.index({ 'season.year': 1, 'season.season': 1 });
cropRecommendationSchema.index({ 'inputData.location.coordinates': '2dsphere' });
cropRecommendationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Update timestamp before saving
cropRecommendationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get recommendations for a farmer
cropRecommendationSchema.statics.getLatestForFarmer = function(farmerId, season, year) {
  return this.findOne({
    farmerId: farmerId,
    'season.season': season,
    'season.year': year
  }).sort({ createdAt: -1 });
};

// Method to check if recommendation is still valid
cropRecommendationSchema.methods.isValid = function() {
  return this.expiresAt > new Date();
};

// Method to get top N recommendations
cropRecommendationSchema.methods.getTopRecommendations = function(n = 3) {
  return this.recommendations
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, n);
};

module.exports = mongoose.model('CropRecommendation', cropRecommendationSchema);
