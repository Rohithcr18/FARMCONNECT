const mongoose = require('mongoose');

const weatherDataSchema = new mongoose.Schema({
  // Location Information
  location: {
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    district: String,
    state: String,
    name: String // Location name for reference
  },

  // Current Weather Data
  current: {
    temperature: Number, // in Celsius
    humidity: Number, // percentage
    pressure: Number, // in hPa
    windSpeed: Number, // in km/h
    windDirection: Number, // in degrees
    visibility: Number, // in km
    uvIndex: Number,
    cloudCover: Number, // percentage
    condition: String, // clear, cloudy, rainy, etc.
    icon: String // weather icon code
  },

  // Rainfall Data
  rainfall: {
    current: Number, // mm in last hour
    daily: Number, // mm in last 24 hours
    weekly: Number, // mm in last 7 days
    monthly: Number, // mm in current month
    probability: Number // percentage chance of rain
  },

  // 7-Day Forecast
  forecast: [{
    date: Date,
    temperature: {
      min: Number,
      max: Number,
      avg: Number
    },
    humidity: {
      min: Number,
      max: Number,
      avg: Number
    },
    rainfall: {
      amount: Number, // expected mm
      probability: Number // percentage
    },
    windSpeed: Number,
    condition: String,
    icon: String,
    sunrise: Date,
    sunset: Date
  }],

  // Historical Data (for AI training)
  historical: {
    avgTemperature: Number,
    avgRainfall: Number,
    avgHumidity: Number,
    extremes: {
      maxTemp: { value: Number, date: Date },
      minTemp: { value: Number, date: Date },
      maxRainfall: { value: Number, date: Date }
    }
  },

  // AI Predictions
  aiPredictions: {
    rainPrediction: {
      next24Hours: {
        probability: Number,
        amount: Number,
        confidence: Number
      },
      next7Days: [{
        date: Date,
        probability: Number,
        amount: Number,
        confidence: Number
      }]
    },
    cropSuitability: {
      temperature: { suitable: Boolean, reason: String },
      humidity: { suitable: Boolean, reason: String },
      rainfall: { suitable: Boolean, reason: String }
    }
  },

  // Data Source & Quality
  dataSource: {
    type: String,
    enum: ['openweather', 'weatherapi', 'imd', 'satellite', 'iot_sensor'],
    default: 'openweather'
  },
  accuracy: Number, // confidence in data accuracy (0-100)
  
  // Alerts & Warnings
  alerts: [{
    type: {
      type: String,
      enum: ['heavy_rain', 'drought', 'heatwave', 'frost', 'storm', 'flood']
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'extreme']
    },
    message: String,
    startTime: Date,
    endTime: Date,
    isActive: { type: Boolean, default: true }
  }],

  // Timestamps
  recordedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for efficient queries
weatherDataSchema.index({ 'location.coordinates': '2dsphere' });
weatherDataSchema.index({ recordedAt: -1 });
weatherDataSchema.index({ 'location.district': 1, 'location.state': 1 });

// Update timestamp before saving
weatherDataSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to find weather by location
weatherDataSchema.statics.findByLocation = function(lat, lng, radius = 10) {
  return this.findOne({
    'location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radius * 1000 // Convert km to meters
      }
    }
  }).sort({ recordedAt: -1 });
};

// Method to check if data is fresh (less than 1 hour old)
weatherDataSchema.methods.isFresh = function() {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  return this.recordedAt > oneHourAgo;
};

module.exports = mongoose.model('WeatherData', weatherDataSchema);
