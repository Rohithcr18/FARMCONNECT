const User = require('../models/User');
const Land = require('../models/Land');
const Equipment = require('../models/Equipment');
const CropLog = require('../models/CropLog');
const AdminLog = require('../models/AdminLog');
const CropRecommendation = require('../models/CropRecommendation');

// Dashboard Overview - Get statistics
const getDashboardStats = async (req, res) => {
  try {
    // Get counts for different entities
    const [
      totalUsers,
      totalOwners,
      totalRenters,
      totalAdmins,
      activeUsers,
      totalLands,
      approvedLands,
      pendingLands,
      rejectedLands,
      totalEquipment,
      approvedEquipment,
      pendingEquipment,
      totalCropLogs,
      recentCropLogs
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ userType: 'owner' }),
      User.countDocuments({ userType: 'renter' }),
      User.countDocuments({ userType: 'admin' }),
      User.countDocuments({ isActive: true }),
      Land.countDocuments(),
      Land.countDocuments({ approvalStatus: 'approved' }),
      Land.countDocuments({ approvalStatus: 'pending' }),
      Land.countDocuments({ approvalStatus: 'rejected' }),
      Equipment.countDocuments(),
      Equipment.countDocuments({ approvalStatus: 'approved' }),
      Equipment.countDocuments({ approvalStatus: 'pending' }),
      CropLog.countDocuments(),
      CropLog.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } })
    ]);

    // Get recent activity
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email userType createdAt');

    const recentLands = await Land.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('owner', 'name email')
      .select('title type approvalStatus createdAt owner');

    // Get AI usage statistics
    const aiUsageStats = await CropLog.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 },
          avgResponseTime: { $avg: '$responseTime' }
        }
      }
    ]);

    // Get daily stats for the last 7 days
    const dailyStats = await CropLog.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          users: {
            total: totalUsers,
            owners: totalOwners,
            renters: totalRenters,
            admins: totalAdmins,
            active: activeUsers
          },
          lands: {
            total: totalLands,
            approved: approvedLands,
            pending: pendingLands,
            rejected: rejectedLands
          },
          equipment: {
            total: totalEquipment,
            approved: approvedEquipment,
            pending: pendingEquipment
          },
          aiUsage: {
            total: totalCropLogs,
            recent: recentCropLogs,
            stats: aiUsageStats
          }
        },
        recentActivity: {
          users: recentUsers,
          lands: recentLands
        },
        charts: {
          dailyAiUsage: dailyStats
        }
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// User Management APIs
const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      userType,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = {};
    if (userType && userType !== 'all') filter.userType = userType;
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

const banUnbanUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body;

    if (!['ban', 'unban'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "ban" or "unban"'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent banning other admins
    if (user.userType === 'admin' && action === 'ban') {
      return res.status(403).json({
        success: false,
        message: 'Cannot ban admin users'
      });
    }

    // Update user status
    user.isActive = action === 'unban';
    await user.save();

    res.json({
      success: true,
      message: `User ${action === 'ban' ? 'banned' : 'unbanned'} successfully`,
      data: {
        user: user.getProfile()
      }
    });
  } catch (error) {
    console.error('Ban/Unban user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user status',
      error: error.message
    });
  }
};

// Land Management APIs
const getAllLandsAdmin = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      approvalStatus,
      type,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = {};
    if (approvalStatus && approvalStatus !== 'all') filter.approvalStatus = approvalStatus;
    if (type && type !== 'all') filter.type = type;
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'location.city': new RegExp(search, 'i') }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [lands, total] = await Promise.all([
      Land.find(filter)
        .populate('owner', 'name email userType')
        .populate('approvedBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Land.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        lands,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all lands admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching lands',
      error: error.message
    });
  }
};

const approveLand = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "approve" or "reject"'
      });
    }

    const land = await Land.findById(id).populate('owner', 'name email');
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land not found'
      });
    }

    // Update land approval status
    land.approvalStatus = action === 'approve' ? 'approved' : 'rejected';
    land.approvedBy = req.user._id;
    land.approvedAt = new Date();
    if (action === 'reject' && reason) {
      land.rejectionReason = reason;
    }

    await land.save();

    res.json({
      success: true,
      message: `Land ${action}d successfully`,
      data: {
        land
      }
    });
  } catch (error) {
    console.error('Approve land error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating land status',
      error: error.message
    });
  }
};

// Equipment Management APIs
const getAllEquipmentAdmin = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      approvalStatus,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = {};
    if (approvalStatus && approvalStatus !== 'all') filter.approvalStatus = approvalStatus;
    if (category && category !== 'all') filter.category = category;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [equipment, total] = await Promise.all([
      Equipment.find(filter)
        .populate('owner', 'name email userType')
        .populate('approvedBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Equipment.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        equipment,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all equipment admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching equipment',
      error: error.message
    });
  }
};

const approveEquipment = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "approve" or "reject"'
      });
    }

    const equipment = await Equipment.findById(id).populate('owner', 'name email');
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Update equipment approval status
    equipment.approvalStatus = action === 'approve' ? 'approved' : 'rejected';
    equipment.approvedBy = req.user._id;
    equipment.approvedAt = new Date();
    if (action === 'reject' && reason) {
      equipment.rejectionReason = reason;
    }

    await equipment.save();

    res.json({
      success: true,
      message: `Equipment ${action}d successfully`,
      data: {
        equipment
      }
    });
  } catch (error) {
    console.error('Approve equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating equipment status',
      error: error.message
    });
  }
};

// Crop AI Logs APIs
const getCropLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      action,
      success,
      userId,
      dateFrom,
      dateTo,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = {};
    if (action && action !== 'all') filter.action = action;
    if (success !== undefined) filter.success = success === 'true';
    if (userId) filter.userId = userId;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      CropLog.find(filter)
        .populate('userId', 'name email userType')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      CropLog.countDocuments(filter)
    ]);

    // Get summary statistics
    const stats = await CropLog.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          successfulCalls: { $sum: { $cond: ['$success', 1, 0] } },
          avgResponseTime: { $avg: '$responseTime' },
          actions: {
            $push: '$action'
          }
        }
      }
    ]);

    const actionStats = await CropLog.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 },
          avgResponseTime: { $avg: '$responseTime' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        },
        statistics: {
          summary: stats[0] || { totalCalls: 0, successfulCalls: 0, avgResponseTime: 0 },
          byAction: actionStats
        }
      }
    });
  } catch (error) {
    console.error('Get crop logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crop logs',
      error: error.message
    });
  }
};

// Admin Logs APIs
const getAdminLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      action,
      adminId,
      dateFrom,
      dateTo,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = {};
    if (action && action !== 'all') filter.action = action;
    if (adminId) filter.adminId = adminId;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AdminLog.find(filter)
        .populate('adminId', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      AdminLog.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get admin logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching admin logs',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  banUnbanUser,
  getAllLandsAdmin,
  approveLand,
  getAllEquipmentAdmin,
  approveEquipment,
  getCropLogs,
  getAdminLogs
};
