const Equipment = require('../models/Equipment');

// Get all equipment with filtering and pagination
const getAllEquipment = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      city,
      state,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { 'availability.isAvailable': true, status: 'active' };
    
    if (category) filter.category = category;
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (state) filter['location.state'] = new RegExp(state, 'i');
    
    if (minPrice || maxPrice) {
      filter['pricing.daily'] = {};
      if (minPrice) filter['pricing.daily'].$gte = parseFloat(minPrice);
      if (maxPrice) filter['pricing.daily'].$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const equipment = await Equipment.find(filter)
      .populate('owner', 'name email phone')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Equipment.countDocuments(filter);

    res.status(200).json({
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
    console.error('Get all equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching equipment'
    });
  }
};

// Get single equipment by ID
const getEquipmentById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const equipment = await Equipment.findById(id)
      .populate('owner', 'name email phone profileImage');

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Increment views
    await equipment.incrementViews();

    res.status(200).json({
      success: true,
      data: { equipment }
    });
  } catch (error) {
    console.error('Get equipment by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching equipment'
    });
  }
};

// Create new equipment (owner only)
const createEquipment = async (req, res) => {
  try {
    const equipmentData = {
      ...req.body,
      owner: req.user.id
    };

    const equipment = new Equipment(equipmentData);
    await equipment.save();

    await equipment.populate('owner', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Equipment created successfully',
      data: { equipment }
    });
  } catch (error) {
    console.error('Create equipment error:', error);
    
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
      message: 'Server error while creating equipment'
    });
  }
};

// Create new equipment with images (owner only)
const createEquipmentWithImages = async (req, res) => {
  try {
    // Parse nested object fields from form data
    const equipmentData = {
      name: req.body.name,
      description: req.body.description,
      category: req.body.category,
      condition: req.body.condition,
      year: parseInt(req.body.year),
      rentalPrice: {
        amount: parseFloat(req.body['rentalPrice[amount]']),
        period: req.body['rentalPrice[period]'] || 'per_day',
        currency: req.body['rentalPrice[currency]'] || 'INR'
      },
      location: {
        address: req.body['location[address]'],
        city: req.body['location[city]'],
        state: req.body['location[state]'],
        zipCode: req.body['location[zipCode]']
      },
      availability: {
        isAvailable: req.body['availability[isAvailable]'] !== 'false',
        availableFrom: req.body['availability[availableFrom]'] ? new Date(req.body['availability[availableFrom]']) : new Date()
      },
      status: req.body.status || 'active',
      owner: req.user.id
    };

    // Parse specifications object from form data
    if (req.body.specifications) {
      if (typeof req.body.specifications === 'string') {
        try {
          equipmentData.specifications = JSON.parse(req.body.specifications);
        } catch (e) {
          equipmentData.specifications = {};
        }
      } else {
        equipmentData.specifications = req.body.specifications || {};
      }
    }

    // Handle specifications from individual fields
    const specs = {};
    Object.keys(req.body).forEach(key => {
      if (key.startsWith('specifications[') && key.endsWith(']')) {
        const specKey = key.slice(14, -1); // Remove 'specifications[' and ']'
        specs[specKey] = req.body[key];
      }
    });
    if (Object.keys(specs).length > 0) {
      equipmentData.specifications = { ...equipmentData.specifications, ...specs };
    }

    // Add optional fields
    if (req.body.brand) equipmentData.brand = req.body.brand;
    if (req.body.model) equipmentData.model = req.body.model;
    if (req.body.contactPhone) equipmentData.contactPhone = req.body.contactPhone;
    if (req.body.contactEmail) equipmentData.contactEmail = req.body.contactEmail;

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      equipmentData.images = req.files.map((file, index) => {
        const imageUrl = `/uploads/equipment/${file.filename}`;
        return {
          url: imageUrl,
          caption: `Image ${index + 1}`,
          isPrimary: index === 0 // First image is primary
        };
      });
    }

    const equipment = new Equipment(equipmentData);
    await equipment.save();

    await equipment.populate('owner', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Equipment created successfully',
      data: { equipment }
    });
  } catch (error) {
    console.error('Create equipment with images error:', error);
    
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
      message: 'Server error while creating equipment'
    });
  }
};

// Update equipment (owner only)
const updateEquipment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const equipment = await Equipment.findById(id);
    
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Check if user is the owner
    if (equipment.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this equipment'
      });
    }

    const updatedEquipment = await Equipment.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('owner', 'name email phone');

    res.status(200).json({
      success: true,
      message: 'Equipment updated successfully',
      data: { equipment: updatedEquipment }
    });
  } catch (error) {
    console.error('Update equipment error:', error);
    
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
      message: 'Server error while updating equipment'
    });
  }
};

// Delete equipment (owner only)
const deleteEquipment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const equipment = await Equipment.findById(id);
    
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Check if user is the owner
    if (equipment.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this equipment'
      });
    }

    await Equipment.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Equipment deleted successfully'
    });
  } catch (error) {
    console.error('Delete equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting equipment'
    });
  }
};

// Get user's equipment (owner only)
const getUserEquipment = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const equipment = await Equipment.find({ owner: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Equipment.countDocuments({ owner: req.user.id });

    res.status(200).json({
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
    console.error('Get user equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user equipment'
    });
  }
};

module.exports = {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  createEquipmentWithImages,
  updateEquipment,
  deleteEquipment,
  getUserEquipment
};
