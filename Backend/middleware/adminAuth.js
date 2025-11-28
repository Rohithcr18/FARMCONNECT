const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AdminLog = require('../models/AdminLog');

// Middleware to verify admin JWT and permissions
const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Find user and check if admin
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    // Check if user is admin
    if (user.userType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Account is deactivated.'
      });
    }

    // Attach user info to request
    req.user = user;
    req.userId = user._id;
    req.user.id = user._id.toString();
    
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
};

// Middleware to log admin actions
const logAdminAction = (action, targetType) => {
  return async (req, res, next) => {
    // Store original res.json to intercept response
    const originalJson = res.json;
    
    res.json = function(data) {
      // Log the action after successful response
      if (data.success !== false) {
        setImmediate(async () => {
          try {
            const logData = {
              adminId: req.user._id,
              action: action,
              targetType: targetType,
              targetId: req.params.id || null,
              description: generateActionDescription(action, req, data),
              metadata: {
                requestBody: req.body,
                requestParams: req.params,
                requestQuery: req.query,
                responseData: data
              },
              ipAddress: req.ip || req.connection.remoteAddress,
              userAgent: req.get('User-Agent')
            };

            const adminLog = new AdminLog(logData);
            await adminLog.save();
          } catch (logError) {
            console.error('Error logging admin action:', logError);
          }
        });
      }
      
      // Call original json method
      originalJson.call(this, data);
    };
    
    next();
  };
};

// Helper function to generate action descriptions
const generateActionDescription = (action, req, responseData) => {
  const adminName = req.user.name;
  const targetId = req.params.id;
  
  switch (action) {
    case 'user_ban':
      return `${adminName} banned user ${targetId}`;
    case 'user_unban':
      return `${adminName} unbanned user ${targetId}`;
    case 'user_view':
      return `${adminName} viewed user management page`;
    case 'land_approve':
      return `${adminName} approved land listing ${targetId}`;
    case 'land_reject':
      return `${adminName} rejected land listing ${targetId}`;
    case 'land_view':
      return `${adminName} viewed land management page`;
    case 'equipment_approve':
      return `${adminName} approved equipment listing ${targetId}`;
    case 'equipment_reject':
      return `${adminName} rejected equipment listing ${targetId}`;
    case 'equipment_view':
      return `${adminName} viewed equipment management page`;
    case 'crop_log_view':
      return `${adminName} viewed crop AI logs`;
    case 'dashboard_view':
      return `${adminName} accessed admin dashboard`;
    default:
      return `${adminName} performed ${action} on ${targetId || 'system'}`;
  }
};

module.exports = {
  verifyAdmin,
  logAdminAction
};
