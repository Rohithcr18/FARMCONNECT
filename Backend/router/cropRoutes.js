const express = require('express');
const {
    getCropRecommendation,
    getYieldPrediction,
    getCropOptions,
    getCropStatistics,
    getCropRecommendationHistory
} = require('../controllers/cropController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Public routes (no authentication required)
router.post('/recommend', getCropRecommendation);
router.post('/predict-yield', getYieldPrediction);
router.get('/options', getCropOptions);

// Split into two separate routes instead of using optional parameter
router.get('/statistics', getCropStatistics); 
router.get('/statistics/:crop', getCropStatistics);

// Protected routes (authentication required)
router.get('/history', authenticateToken, getCropRecommendationHistory);

module.exports = router;
