const Land = require('../models/Land');
const Favorite = require('../models/Favorite');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
// Get all lands with filtering and pagination
const getAllLands = async (req, res) => {

  try {
    const {
      page = 1,
      limit = 10,
      type,
      city,
      state,
      minPrice,
      maxPrice,
      minSize,
      maxSize,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { 'availability.isAvailable': true, status: 'active' };
    if (type) filter.type = type;
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (state) filter['location.state'] = new RegExp(state, 'i');
    if (minPrice || maxPrice) {
      filter['price.amount'] = {};
      if (minPrice) filter['price.amount'].$gte = parseFloat(minPrice);
      if (maxPrice) filter['price.amount'].$lte = parseFloat(maxPrice);
    }
    if (minSize || maxSize) {
      filter['size.value'] = {};
      if (minSize) filter['size.value'].$gte = parseFloat(minSize);
      if (maxSize) filter['size.value'].$lte = parseFloat(maxSize);
    }
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    const skip = (page - 1) * limit;
    const lands = await Land.find(filter)
      .populate('owner', 'name email phone')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Land.countDocuments(filter);
    res.status(200).json({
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
    console.error('Get all lands error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching lands'
    });
  }
}


// Get single land by ID
const getLandById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const land = await Land.findById(id)
      .populate('owner', 'name email phone profileImage');

    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land not found'
      });
    }

    // Increment views
    await land.incrementViews();

    res.status(200).json({
      success: true,
      data: { land }
    });
  } catch (error) {
    console.error('Get land by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching land'
    });
  }
};

// Create new land (owner only)
const createLand = async (req, res) => {
  try {
    const landData = {
      ...req.body,
      owner: req.user.id
    };

    const land = new Land(landData);
    await land.save();

    await land.populate('owner', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Land created successfully',
      data: { land }
    });
  } catch (error) {
    console.error('Create land error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating land'
    });
  }
};

// Multer configuration for image uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/lands');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'land-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Create new land with images (owner only)
const createLandWithImages = async (req, res) => {
  console.log('[LAND CREATE START] Received request to create land with images.');

  try {
    console.log('[LAND CREATE] Request body:', req.body);
    console.log('[LAND CREATE] Files received:', req.files ? req.files.length : 0);

    // Check if landData is provided as JSON
    let landData;
    if (req.body.landData) {
      try {
        landData = JSON.parse(req.body.landData);
        console.log('[LAND CREATE] Successfully parsed landData JSON.');
      } catch (error) {
        console.error('[LAND CREATE ERROR] Invalid JSON in landData:', error);
        return res.status(400).json({
          success: false,
          message: 'Invalid land data format',
          errors: ['Land data must be valid JSON']
        });
      }
    } else {
      console.error('[LAND CREATE ERROR] Missing landData in request body.');
      return res.status(400).json({
        success: false,
        message: 'Missing land data',
        errors: ['Land data is required']
      });
    }

    // Ensure user is authenticated for ownership
    console.log('[LAND CREATE] Validating user authentication...');
    if (!req.user || !req.user.id) {
      console.error('[LAND CREATE ERROR] Authentication failed. No user ID found.');
      return res.status(401).json({
        success: false,
        message: 'Authentication required to create land'
      });
    }
    console.log(`[LAND CREATE] User authenticated: ${req.user.id}`);

    // Helper to parse boolean-like values
    const toBool = (v) => v === true || v === 'true' || v === 1 || v === '1';

    // Coerce incoming types and sanitize
    console.log('[LAND CREATE] Coercing and sanitizing input data...');
    if (landData?.size) {
      landData.size = {
        value: landData.size.value !== undefined ? Number(landData.size.value) : undefined,
        unit: landData.size.unit ? String(landData.size.unit).trim().toLowerCase() : undefined
      };
    }

    if (landData?.price) {
      landData.price = {
        amount: landData.price.amount !== undefined ? Number(landData.price.amount) : undefined,
        period: landData.price.period ? String(landData.price.period).trim() : undefined,
        currency: landData.price.currency ? String(landData.price.currency).trim() : 'INR'
      };
    }

    if (landData?.location) {
      landData.location = {
        address: landData.location.address ? String(landData.location.address).trim() : undefined,
        city: landData.location.city ? String(landData.location.city).trim() : undefined,
        state: landData.location.state ? String(landData.location.state).trim() : undefined,
        zipCode: landData.location.zipCode ? String(landData.location.zipCode).trim() : undefined,
        coordinates: landData.location.coordinates || undefined
      };
    }

    if (landData?.accessibility) {
      landData.accessibility = {
        roadAccess: toBool(landData.accessibility.roadAccess),
        publicTransport: toBool(landData.accessibility.publicTransport),
        nearbyFacilities: Array.isArray(landData.accessibility.nearbyFacilities)
          ? landData.accessibility.nearbyFacilities
          : []
      };
    }

    if (landData?.title) landData.title = String(landData.title).trim();
    if (landData?.description) landData.description = String(landData.description).trim();
    if (landData?.type) landData.type = String(landData.type).trim();
    console.log('[LAND CREATE] Data sanitization complete.');

    // Validate required fields
    console.log('[LAND CREATE] Validating required fields...');
    const requiredFields = ['title', 'description', 'type', 'size', 'location', 'price'];
    const missingFields = requiredFields.filter(field => !landData[field]);
    
    if (missingFields.length > 0) {
      console.error(`[LAND CREATE ERROR] Missing required fields: ${missingFields.join(', ')}`);
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        errors: missingFields.map(field => `${field} is required`)
      });
    }

    // Validate nested required fields
    if (!landData.size?.value || !landData.size?.unit) {
      console.error('[LAND CREATE ERROR] Missing size.value or size.unit.');
      return res.status(400).json({
        success: false,
        message: 'Invalid size data',
        errors: ['Size value and unit are required']
      });
    }

    if (!landData.location?.address || !landData.location?.city || !landData.location?.state || !landData.location?.zipCode) {
      console.error('[LAND CREATE ERROR] Missing required location fields.');
      return res.status(400).json({
        success: false,
        message: 'Invalid location data',
        errors: ['Address, city, state, and zipCode are required']
      });
    }

    if (!landData.price?.amount || !landData.price?.period) {
      console.error('[LAND CREATE ERROR] Missing price.amount or price.period.');
      return res.status(400).json({
        success: false,
        message: 'Invalid price data',
        errors: ['Price amount and period are required']
      });
    }
    console.log('[LAND CREATE] Required field validation passed.');

    // Validate enumerations and ranges to match schema
    console.log('[LAND CREATE] Validating enums and ranges...');
    const allowedTypes = ['agricultural', 'development', 'residential', 'commercial'];
    const allowedPeriods = ['per_month', 'per_year', 'per_season', 'one_time'];

    if (!allowedTypes.includes(landData.type)) {
      console.error(`[LAND CREATE ERROR] Invalid land type: ${landData.type}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid land type',
        errors: [`type must be one of: ${allowedTypes.join(', ')}`]
      });
    }

    if (!allowedPeriods.includes(landData.price.period)) {
      console.error(`[LAND CREATE ERROR] Invalid price period: ${landData.price.period}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid price period',
        errors: [`price.period must be one of: ${allowedPeriods.join(', ')}`]
      });
    }

    if (Number.isNaN(landData.size.value) || landData.size.value < 0.1) {
      console.error(`[LAND CREATE ERROR] Invalid size value: ${landData.size.value}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid size value',
        errors: ['size.value must be a number >= 0.1']
      });
    }

    if (Number.isNaN(landData.price.amount) || landData.price.amount < 0) {
      console.error(`[LAND CREATE ERROR] Invalid price amount: ${landData.price.amount}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid price amount',
        errors: ['price.amount must be a positive number']
      });
    }
    console.log('[LAND CREATE] Enums and ranges validation passed.');

    // Add owner and default values
    console.log('[LAND CREATE] All validation passed. Preparing final data object...');
    const finalLandData = {
      ...landData,
      owner: req.user.id,
      amenities: landData.amenities || [],
      accessibility: {
        roadAccess: landData.accessibility?.roadAccess || false,
        publicTransport: landData.accessibility?.publicTransport || false,
        nearbyFacilities: landData.accessibility?.nearbyFacilities || []
      },
      availability: {
        isAvailable: landData.availability?.isAvailable !== false,
        availableFrom: landData.availability?.availableFrom ? new Date(landData.availability.availableFrom) : new Date(),
        availableTo: landData.availability?.availableTo ? new Date(landData.availability.availableTo) : undefined
      },
      status: landData.status || 'active'
    };

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      console.log(`[LAND CREATE] Processing ${req.files.length} uploaded images.`);
      finalLandData.images = req.files.map((file, index) => {
        const imageUrl = `/uploads/lands/${file.filename}`;
        return {
          url: imageUrl,
          caption: `Image ${index + 1}`,
          isPrimary: index === 0 // First image is primary
        };
      });
    }

    // Create and save the land
    console.log('[LAND CREATE] Attempting to save new land document to database...');
    let land;
    try {
      land = new Land(finalLandData);
      await land.save();
      console.log(`[LAND CREATE] Successfully saved land document with ID: ${land._id}`);
      // Populate owner information
      await land.populate('owner', 'name email phone');
      // Defensive: ensure images are always present in response
      if (!land.images && finalLandData.images) {
        land.images = finalLandData.images;
      }
      console.log('[LAND CREATE SUCCESS] Land listing created successfully.');
      return res.status(201).json({
        success: true,
        message: 'Land listing created successfully',
        data: { land }
      });
    } catch (saveError) {
      console.error('[LAND CREATE ERROR] Error after save attempt:', saveError);
      // Clean up uploaded files if there's an error
      if (req.files && req.files.length > 0) {
        req.files.forEach(async (file) => {
          try {
            await fs.unlink(file.path);
          } catch (unlinkError) {
            console.error('[LAND CREATE ERROR] Error deleting file during cleanup:', unlinkError);
          }
        });
      }
      if (saveError.name === 'ValidationError') {
        const errors = Object.values(saveError.errors).map(err => err.message);
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors
        });
      }
      return res.status(500).json({
        success: false,
        message: 'Server error while creating land (save failed)'
      });
    }
  } catch (error) {
    console.error('[LAND CREATE ERROR] Unexpected error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating land'
    });
  }
};

// Update land (owner only)
const updateLand = async (req, res) => {
  try {
    const { id } = req.params;
    
    const land = await Land.findById(id);
    
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land not found'
      });
    }

    // Check if user is the owner
    if (land.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this land'
      });
    }

    const updatedLand = await Land.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('owner', 'name email phone');

    res.status(200).json({
      success: true,
      message: 'Land updated successfully',
      data: { land: updatedLand }
    });
  } catch (error) {
    console.error('Update land error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating land'
    });
  }
};

// Delete land (owner only)
const deleteLand = async (req, res) => {
  try {
    const { id } = req.params;
    
    const land = await Land.findById(id);
    
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land not found'
      });
    }

    // Check if user is the owner
    if (land.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this land'
      });
    }

    await Land.findByIdAndDelete(id);
    
    // Also remove from favorites
    await Favorite.deleteMany({ land: id });

    res.status(200).json({
      success: true,
      message: 'Land deleted successfully'
    });
  } catch (error) {
    console.error('Delete land error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting land'
    });
  }
};

// Get user's lands (owner only)
const getUserLands = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const lands = await Land.find({ owner: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Land.countDocuments({ owner: req.user.id });

    res.status(200).json({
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
    console.error('Get user lands error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user lands'
    });
  }
};

// Toggle favorite
const toggleFavorite = async (req, res) => {
  try {
    const { landId } = req.params;
    const userId = req.user.id;

    // Check if land exists
    const land = await Land.findById(landId);
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land not found'
      });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      user: userId,
      land: landId
    });

    if (existingFavorite) {
      // Remove from favorites
      await Favorite.findByIdAndDelete(existingFavorite._id);
      res.status(200).json({
        success: true,
        message: 'Removed from favorites',
        data: { isFavorited: false }
      });
    } else {
      // Add to favorites
      const favorite = new Favorite({
        user: userId,
        land: landId
      });
      await favorite.save();
      
      res.status(200).json({
        success: true,
        message: 'Added to favorites',
        data: { isFavorited: true }
      });
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling favorite'
    });
  }
};

// Get user favorites
const getUserFavorites = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const favorites = await Favorite.find({ user: req.user.id })
      .populate({
        path: 'land',
        populate: {
          path: 'owner',
          select: 'name email phone'
        }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Favorite.countDocuments({ user: req.user.id });

    const lands = favorites.map(fav => fav.land).filter(land => land !== null);

    res.status(200).json({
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
    console.error('Get user favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching favorites'
    });
  }
}
module.exports = {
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
};