const express = require('express');
const { contactForm } = require('../controllers/controller');
const authRoutes = require('./authRoutes');
const landRoutes = require('./landRoutes');
const equipmentRoutes = require('./equipmentRoutes');
const cropRoutes = require('./cropRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

// Contact form route
router.post('/contact', contactForm);

// Authentication routes
router.use('/auth', authRoutes);

// Land routes
router.use('/lands', landRoutes);

// Equipment routes
router.use('/equipment', equipmentRoutes);

// Crop AI routes
router.use('/crops', cropRoutes);

// Admin routes
router.use('/admin', adminRoutes);

module.exports = router;
