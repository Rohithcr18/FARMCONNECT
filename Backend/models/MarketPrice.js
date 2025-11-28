const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
  // Crop Information
  cropName: {
    type: String,
    required: true,
    trim: true
  },
  variety: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['cereals', 'pulses', 'oilseeds', 'spices', 'fruits', 'vegetables', 'cash_crops'],
    required: true
  },

  // Market Information
  market: {
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['mandi', 'wholesale', 'retail', 'online', 'direct'],
      required: true
    },
    location: {
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      },
      address: String,
      district: { type: String, required: true },
      state: { type: String, required: true },
      pincode: String
    },
    contact: {
      phone: String,
      email: String,
      website: String
    }
  },

  // Price Information
  pricing: {
    currentPrice: {
      type: Number,
      required: true // per quintal
    },
    unit: {
      type: String,
      enum: ['quintal', 'kg', 'ton', 'bag'],
      default: 'quintal'
    },
    currency: {
      type: String,
      default: 'INR'
    },
    priceRange: {
      min: Number,
      max: Number,
      avg: Number
    },
    msp: Number, // Minimum Support Price (if applicable)
    quality: {
      type: String,
      enum: ['premium', 'standard', 'below_standard'],
      default: 'standard'
    }
  },

  // Historical Price Data (for trend analysis)
  priceHistory: [{
    date: Date,
    price: Number,
    volume: Number, // quantity traded
    source: String
  }],

  // Market Trends
  trends: {
    weeklyChange: {
      value: Number, // percentage change
      direction: { type: String, enum: ['up', 'down', 'stable'] }
    },
    monthlyChange: {
      value: Number,
      direction: { type: String, enum: ['up', 'down', 'stable'] }
    },
    seasonalTrend: String, // description of seasonal pattern
    demandSupply: {
      demand: { type: String, enum: ['high', 'medium', 'low'] },
      supply: { type: String, enum: ['high', 'medium', 'low'] },
      balance: { type: String, enum: ['surplus', 'balanced', 'deficit'] }
    }
  },

  // Trading Information
  trading: {
    volume: Number, // quantity traded today
    arrivals: Number, // new arrivals in market
    stockLevel: {
      type: String,
      enum: ['high', 'medium', 'low', 'out_of_stock']
    },
    tradingHours: {
      open: String,
      close: String
    }
  },

  // Quality Parameters
  quality: {
    grade: String,
    moisture: Number, // percentage
    purity: Number, // percentage
    foreignMatter: Number, // percentage
    damagedGrains: Number, // percentage
    certification: [String] // organic, fair_trade, etc.
  },

  // Seasonal Information
  season: {
    harvestSeason: [String], // months when harvested
    peakSeason: [String], // months of peak availability
    offSeason: [String] // months of low availability
  },

  // AI Predictions
  predictions: {
    nextWeekPrice: {
      predicted: Number,
      confidence: Number,
      factors: [String]
    },
    nextMonthPrice: {
      predicted: Number,
      confidence: Number,
      factors: [String]
    },
    bestSellingTime: {
      date: Date,
      expectedPrice: Number,
      reason: String
    }
  },

  // Data Source & Reliability
  dataSource: {
    type: String,
    enum: ['government', 'mandi_board', 'trader', 'farmer', 'api', 'manual'],
    required: true
  },
  reliability: {
    type: Number,
    min: 0,
    max: 100,
    default: 80
  },
  verified: {
    type: Boolean,
    default: false
  },
  verifiedBy: String,

  // Alerts & Notifications
  alerts: [{
    type: {
      type: String,
      enum: ['price_drop', 'price_rise', 'high_demand', 'low_supply', 'good_selling_time']
    },
    threshold: Number,
    message: String,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
  }],

  // Timestamps
  recordedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  validUntil: {
    type: Date,
    default: function() {
      // Price data valid for 24 hours
      return new Date(Date.now() + 24 * 60 * 60 * 1000);
    }
  }
});

// Indexes for efficient queries
marketPriceSchema.index({ cropName: 1, 'market.district': 1, recordedAt: -1 });
marketPriceSchema.index({ 'market.location.coordinates': '2dsphere' });
marketPriceSchema.index({ category: 1, recordedAt: -1 });
marketPriceSchema.index({ validUntil: 1 }, { expireAfterSeconds: 0 });

// Update timestamp before saving
marketPriceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to find prices by location
marketPriceSchema.statics.findNearbyPrices = function(lat, lng, cropName, radius = 50) {
  return this.find({
    cropName: new RegExp(cropName, 'i'),
    'market.location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radius * 1000 // Convert km to meters
      }
    },
    validUntil: { $gt: new Date() }
  }).sort({ recordedAt: -1 });
};

// Static method to get price trends
marketPriceSchema.statics.getPriceTrends = function(cropName, district, days = 30) {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return this.find({
    cropName: new RegExp(cropName, 'i'),
    'market.district': district,
    recordedAt: { $gte: startDate }
  }).sort({ recordedAt: 1 });
};

// Method to check if price data is fresh
marketPriceSchema.methods.isFresh = function() {
  return this.validUntil > new Date();
};

// Method to calculate price change percentage
marketPriceSchema.methods.calculatePriceChange = function(previousPrice) {
  if (!previousPrice) return 0;
  return ((this.pricing.currentPrice - previousPrice) / previousPrice) * 100;
};

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
