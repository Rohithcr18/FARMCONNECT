const mongoose = require('mongoose');

const farmJournalSchema = new mongoose.Schema({
  // Farmer Reference
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farmer',
    required: true
  },

  // Farm Field Reference
  fieldId: {
    type: String, // Reference to farmBoundaries array index
    required: true
  },
  fieldName: String,

  // Crop Information
  crop: {
    name: {
      type: String,
      required: true
    },
    variety: String,
    season: {
      type: String,
      enum: ['kharif', 'rabi', 'zaid', 'perennial'],
      required: true
    },
    year: {
      type: Number,
      required: true
    },
    area: Number // in acres
  },

  // Activity Logs
  activities: [{
    type: {
      type: String,
      enum: [
        'land_preparation', 'sowing', 'irrigation', 'fertilizer_application',
        'pesticide_application', 'weeding', 'harvesting', 'post_harvest',
        'soil_testing', 'equipment_maintenance', 'other'
      ],
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    description: String,
    
    // Specific details based on activity type
    details: {
      // For sowing
      seedVariety: String,
      seedQuantity: Number,
      seedRate: String, // kg per acre
      sowingMethod: String, // broadcasting, drilling, transplanting
      
      // For irrigation
      irrigationMethod: String,
      waterQuantity: Number, // in liters or hours
      waterSource: String,
      
      // For fertilizer/pesticide application
      productName: String,
      quantity: Number,
      unit: String,
      applicationMethod: String,
      targetPest: String, // for pesticides
      
      // For harvesting
      harvestedQuantity: Number,
      harvestedUnit: String,
      qualityGrade: String,
      moistureContent: Number
    },
    
    // Cost tracking
    cost: {
      amount: Number,
      currency: { type: String, default: 'INR' },
      category: {
        type: String,
        enum: ['seeds', 'fertilizers', 'pesticides', 'labor', 'fuel', 'equipment', 'other']
      }
    },
    
    // Weather conditions during activity
    weather: {
      temperature: Number,
      humidity: Number,
      rainfall: Number,
      condition: String
    },
    
    // Photos/attachments
    attachments: [{
      type: String, // 'image', 'document'
      url: String,
      description: String
    }],
    
    // Notes and observations
    notes: String,
    
    // AI recommendations followed
    aiRecommendationFollowed: {
      type: Boolean,
      default: false
    },
    recommendationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropRecommendation'
    }
  }],

  // Crop Growth Stages
  growthStages: [{
    stage: {
      type: String,
      enum: [
        'germination', 'seedling', 'vegetative', 'flowering',
        'fruit_development', 'maturity', 'harvest_ready'
      ]
    },
    date: Date,
    observations: String,
    healthStatus: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor', 'critical']
    },
    issues: [String], // pest, disease, nutrient deficiency, etc.
    photos: [String] // URLs to photos
  }],

  // Financial Tracking
  economics: {
    totalCost: {
      seeds: { type: Number, default: 0 },
      fertilizers: { type: Number, default: 0 },
      pesticides: { type: Number, default: 0 },
      labor: { type: Number, default: 0 },
      equipment: { type: Number, default: 0 },
      irrigation: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
      total: { type: Number, default: 0 }
    },
    revenue: {
      totalHarvest: Number, // in quintals
      soldQuantity: Number,
      pricePerUnit: Number,
      totalRevenue: Number,
      marketName: String,
      saleDate: Date
    },
    profit: {
      grossProfit: Number,
      netProfit: Number,
      profitMargin: Number, // percentage
      roi: Number // return on investment percentage
    }
  },

  // AI Predictions & Analysis
  aiAnalysis: {
    predictedHarvestDate: Date,
    predictedYield: {
      quantity: Number,
      unit: String,
      confidence: Number
    },
    riskAssessment: [{
      risk: String,
      probability: Number,
      impact: String,
      mitigation: String
    }],
    recommendations: [{
      type: String,
      suggestion: String,
      priority: { type: String, enum: ['low', 'medium', 'high'] },
      deadline: Date
    }],
    yieldOptimization: {
      currentPotential: Number, // percentage
      improvementSuggestions: [String],
      expectedImprovement: Number // percentage
    }
  },

  // Seasonal Summary
  seasonSummary: {
    startDate: Date,
    endDate: Date,
    totalDuration: Number, // days
    majorActivities: [String],
    challenges: [String],
    successes: [String],
    lessonsLearned: String,
    overallRating: {
      type: Number,
      min: 1,
      max: 5
    }
  },

  // Comparison with Previous Seasons
  comparison: {
    previousSeasonYield: Number,
    yieldImprovement: Number, // percentage
    costComparison: Number, // percentage change
    profitComparison: Number, // percentage change
    efficiencyMetrics: {
      costPerQuintal: Number,
      laborHoursPerAcre: Number,
      waterUsagePerAcre: Number
    }
  },

  // Status and Completion
  status: {
    type: String,
    enum: ['planning', 'active', 'completed', 'abandoned'],
    default: 'planning'
  },
  completionPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },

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

// Indexes for efficient queries
farmJournalSchema.index({ farmerId: 1, 'crop.year': -1, 'crop.season': 1 });
farmJournalSchema.index({ 'activities.date': -1 });
farmJournalSchema.index({ status: 1, updatedAt: -1 });

// Update timestamp before saving
farmJournalSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate total cost
  const costs = this.economics.totalCost;
  costs.total = costs.seeds + costs.fertilizers + costs.pesticides + 
                costs.labor + costs.equipment + costs.irrigation + costs.other;
  
  // Calculate profit if revenue exists
  if (this.economics.revenue.totalRevenue) {
    this.economics.profit.grossProfit = this.economics.revenue.totalRevenue - costs.total;
    this.economics.profit.netProfit = this.economics.profit.grossProfit;
    this.economics.profit.profitMargin = (this.economics.profit.netProfit / this.economics.revenue.totalRevenue) * 100;
    this.economics.profit.roi = (this.economics.profit.netProfit / costs.total) * 100;
  }
  
  next();
});

// Static method to get farmer's journal summary
farmJournalSchema.statics.getFarmerSummary = function(farmerId, year) {
  return this.aggregate([
    { $match: { farmerId: farmerId, 'crop.year': year } },
    {
      $group: {
        _id: '$crop.season',
        totalCost: { $sum: '$economics.totalCost.total' },
        totalRevenue: { $sum: '$economics.revenue.totalRevenue' },
        totalProfit: { $sum: '$economics.profit.netProfit' },
        cropCount: { $sum: 1 },
        avgYield: { $avg: '$economics.revenue.totalHarvest' }
      }
    }
  ]);
};

// Method to add new activity
farmJournalSchema.methods.addActivity = function(activityData) {
  this.activities.push({
    ...activityData,
    date: activityData.date || new Date()
  });
  
  // Update completion percentage based on activity type
  const totalStages = 7; // approximate number of major farming stages
  const completedStages = new Set(this.activities.map(a => a.type)).size;
  this.completionPercentage = Math.min((completedStages / totalStages) * 100, 100);
  
  return this.save();
};

// Method to update growth stage
farmJournalSchema.methods.updateGrowthStage = function(stageData) {
  const existingStage = this.growthStages.find(s => s.stage === stageData.stage);
  if (existingStage) {
    Object.assign(existingStage, stageData);
  } else {
    this.growthStages.push(stageData);
  }
  return this.save();
};

module.exports = mongoose.model('FarmJournal', farmJournalSchema);
