const mongoose = require('mongoose');

const landSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Land title is required'], trim: true },
  location: {
    address: { type: String, required: [true, 'Address is required'], trim: true },
    city: { type: String, required: [true, 'City is required'], trim: true },
    state: { type: String, required: [true, 'State is required'], trim: true },
    zipCode: { type: String, required: [true, 'Zip code is required'], trim: true },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  price: {
    amount: { type: Number, required: [true, 'Price is required'], min: [0, 'Price must be positive'] },
    period: { type: String, required: [true, 'Price period is required'], enum: ['per_month', 'per_year', 'per_season', 'one_time'], default: 'per_month' },
    currency: { type: String, default: 'INR' }
  },
  size: {
    value: { type: Number, required: [true, 'Land size is required'], min: [0.1, 'Land size must be at least 0.1'] },
    unit: { type: String, required: [true, 'Size unit is required'], enum: ['acres', 'hectares', 'sqft', 'sqm'], default: 'acres' }
  },
  type: { type: String, required: [true, 'Land type is required'], enum: ['agricultural', 'development'], default: 'agricultural' },
  description: { type: String, required: [true, 'Land description is required'], trim: true },
  amenities: [{ type: String, trim: true }],
  cropType: { type: String, trim: true },
  soilType: { type: String, trim: true },
  irrigation: { type: Boolean, default: false },
  zoning: { type: String, trim: true },
  utilities: { type: Boolean, default: false },
  roadAccess: { type: Boolean, default: false },
  contactPhone: { type: String, trim: true },
  contactEmail: { type: String, trim: true },
  images: [{ url: String, caption: String, isPrimary: { type: Boolean, default: false } }],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'Owner is required'] },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  availability: {
    isAvailable: { type: Boolean, default: true },
    availableFrom: Date
  },
  views: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false }
}, { timestamps: true });

// Index for search optimization
landSchema.index({ city: 1, state: 1 });
landSchema.index({ type: 1, 'availability.isAvailable': 1 });
landSchema.index({ 'price.amount': 1 });
landSchema.index({ owner: 1 });

// Virtual for full address
landSchema.virtual('fullAddress').get(function() {
  if (this.location) {
    return `${this.location.address}, ${this.location.city}, ${this.location.state} ${this.location.zipCode}`;
  }
  return '';
});

// Method to increment views
landSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

module.exports = mongoose.model('Land', landSchema);
