// Table controller for managing restaurant tables
const Table = require('../models/Table');

// @desc    Create new table
// @route   POST /api/tables
// @access  Admin
exports.createTable = async (req, res) => {
  try {
    const { tableNumber, status } = req.body;

    // Validate input
    if (!tableNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide table number'
      });
    }

    // Check if table already exists
    const tableExists = await Table.findOne({ tableNumber });
    
    if (tableExists) {
      return res.status(400).json({
        success: false,
        message: 'Table number already exists'
      });
    }

    // Create table
    const table = await Table.create({
      tableNumber,
      status: status || 'Available'
    });

    res.status(201).json({
      success: true,
      message: 'Table created successfully',
      data: table
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all tables
// @route   GET /api/tables
// @access  Staff/Admin
exports.getAllTables = async (req, res) => {
  try {
    const tables = await Table.find({}).sort({ tableNumber: 1 });

    res.status(200).json({
      success: true,
      count: tables.length,
      data: tables
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single table
// @route   GET /api/tables/:id
// @access  Staff/Admin
exports.getTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      data: table
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update table status
// @route   PUT /api/tables/:id
// @access  Staff/Admin
exports.updateTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Table updated successfully',
      data: table
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete table
// @route   DELETE /api/tables/:id
// @access  Admin
exports.deleteTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Table deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};