const express = require('express');
const {
  getAllLands,
  getLandById,
  createLand,
  createLandWithImages,
  updateLand,
  deleteLand,
  getUserLands,
  toggleFavorite,
  getUserFavorites,
  upload
} = require('../controllers/landController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// User-specific routes (must come before parameterized routes)
router.get('/user/my-lands', authenticateToken, getUserLands);
router.get('/user/favorites', authenticateToken, getUserFavorites);

// Public routes
router.get('/', getAllLands);
router.get('/:id', getLandById);

// Protected routes (authentication required)
router.post('/', authenticateToken, createLand);
router.post('/with-images', authenticateToken, upload.array('images', 10), createLandWithImages);
router.put('/:id', authenticateToken, updateLand);
router.delete('/:id', authenticateToken, deleteLand);

// Favorites routes
router.post('/:landId/favorite', authenticateToken, toggleFavorite);

module.exports = router;
