const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  land: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Land',
    required: [true, 'Land is required']
  }
}, {
  timestamps: true
});

// Ensure a user can't favorite the same land twice
favoriteSchema.index({ user: 1, land: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
