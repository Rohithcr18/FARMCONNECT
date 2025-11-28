const express = require('express');
const router = express.Router();
const { verifyAdmin, logAdminAction } = require('../middleware/adminAuth');
const {
  getDashboardStats,
  getAllUsers,
  banUnbanUser,
  getAllLandsAdmin,
  approveLand,
  getAllEquipmentAdmin,
  approveEquipment,
  getCropLogs,
  getAdminLogs
} = require('../controllers/adminController');

// Apply admin verification middleware to all routes
router.use(verifyAdmin);

// Dashboard Overview
router.get('/dashboard/stats', 
  logAdminAction('dashboard_view', 'dashboard'), 
  getDashboardStats
);

// User Management Routes
router.get('/users', 
  logAdminAction('user_view', 'user'), 
  getAllUsers
);

router.put('/users/:id/ban', 
  logAdminAction('user_ban', 'user'), 
  banUnbanUser
);

// Land Management Routes
router.get('/lands', 
  logAdminAction('land_view', 'land'), 
  getAllLandsAdmin
);

router.put('/lands/:id/approve', 
  logAdminAction('land_approve', 'land'), 
  approveLand
);

// Equipment Management Routes
router.get('/equipments', 
  logAdminAction('equipment_view', 'equipment'), 
  getAllEquipmentAdmin
);

router.put('/equipments/:id/approve', 
  logAdminAction('equipment_approve', 'equipment'), 
  approveEquipment
);

// Crop AI Monitoring Routes
router.get('/crops/logs', 
  logAdminAction('crop_log_view', 'crop_log'), 
  getCropLogs
);

// Admin Activity Logs
router.get('/logs', 
  logAdminAction('admin_log_view', 'admin_log'), 
  getAdminLogs
);

module.exports = router;
