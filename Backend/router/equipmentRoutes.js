const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  createEquipmentWithImages,
  updateEquipment,
  deleteEquipment,
  getUserEquipment
} = require('../controllers/equipmentController');
const { authenticateToken } = require('../middleware/auth');

// Configure multer for equipment image uploads
const storage = multer.diskStorage({
  destination: async function (req, file, cb) {
    try {
      const uploadDir = path.join(__dirname, '../uploads/equipment');
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (err) {
      cb(err);
    }
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'equipment-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 10 // Maximum 10 files
  },
  fileFilter: function (req, file, cb) {
    // Check file type
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

const router = express.Router();

// Public routes
router.get('/', getAllEquipment);
router.get('/:id', getEquipmentById);

// Protected routes (authentication required)
router.post('/', authenticateToken, createEquipment);
router.post('/with-images', authenticateToken, upload.array('images', 10), createEquipmentWithImages);
router.put('/:id', authenticateToken, updateEquipment);
router.delete('/:id', authenticateToken, deleteEquipment);
router.get('/user/my-equipment', authenticateToken, getUserEquipment);

module.exports = router;
