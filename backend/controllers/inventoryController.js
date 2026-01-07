// Inventory controller for ingredient stock management
const Inventory = require('../models/Inventory');

// @desc    Create new inventory item
// @route   POST /api/inventory
// @access  Admin
exports.createInventoryItem = async (req, res) => {
  try {
    const { 
      ingredientName, 
      category, 
      quantity, 
      unit, 
      minStockLevel, 
      pricePerUnit, 
      supplier,
      expiryDate 
    } = req.body;

    // Validate input
    if (!ingredientName || !category || !quantity || !unit || !pricePerUnit) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if ingredient already exists
    const existingItem = await Inventory.findOne({ ingredientName });
    
    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: 'Ingredient already exists in inventory'
      });
    }

    // Create inventory item
    const inventoryItem = await Inventory.create({
      ingredientName,
      category,
      quantity,
      unit,
      minStockLevel: minStockLevel || 10,
      pricePerUnit,
      supplier,
      expiryDate
    });

    res.status(201).json({
      success: true,
      message: 'Inventory item created successfully',
      data: inventoryItem
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all inventory items
// @route   GET /api/inventory
// @access  Staff/Admin
exports.getAllInventoryItems = async (req, res) => {
  try {
    const inventoryItems = await Inventory.find({}).sort({ ingredientName: 1 });

    res.status(200).json({
      success: true,
      count: inventoryItems.length,
      data: inventoryItems
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single inventory item
// @route   GET /api/inventory/:id
// @access  Staff/Admin
exports.getInventoryItem = async (req, res) => {
  try {
    const inventoryItem = await Inventory.findById(req.params.id);

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    res.status(200).json({
      success: true,
      data: inventoryItem
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get low stock items
// @route   GET /api/inventory/alerts/low-stock
// @access  Admin
exports.getLowStockItems = async (req, res) => {
  try {
    const lowStockItems = await Inventory.find({
      $or: [
        { status: 'Low Stock' },
        { status: 'Out of Stock' }
      ]
    }).sort({ quantity: 1 });

    res.status(200).json({
      success: true,
      count: lowStockItems.length,
      message: lowStockItems.length > 0 ? 'Low stock items found' : 'All items are in stock',
      data: lowStockItems
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get items expiring soon (within 7 days)
// @route   GET /api/inventory/alerts/expiring
// @access  Admin
exports.getExpiringItems = async (req, res) => {
  try {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const expiringItems = await Inventory.find({
      expiryDate: {
        $gte: today,
        $lte: nextWeek
      }
    }).sort({ expiryDate: 1 });

    res.status(200).json({
      success: true,
      count: expiringItems.length,
      message: expiringItems.length > 0 ? 'Items expiring soon' : 'No items expiring in next 7 days',
      data: expiringItems
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Admin
exports.updateInventoryItem = async (req, res) => {
  try {
    const inventoryItem = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Inventory item updated successfully',
      data: inventoryItem
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Restock inventory item (Add stock)
// @route   PUT /api/inventory/:id/restock
// @access  Admin
exports.restockInventoryItem = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid quantity'
      });
    }

    const inventoryItem = await Inventory.findById(req.params.id);

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    // Use the model method to update stock
    await inventoryItem.updateStock(quantity, 'add');

    res.status(200).json({
      success: true,
      message: `Successfully restocked ${quantity} ${inventoryItem.unit} of ${inventoryItem.ingredientName}`,
      data: inventoryItem
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Reduce inventory stock (Use ingredient)
// @route   PUT /api/inventory/:id/use
// @access  Staff/Admin
exports.useInventoryItem = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid quantity'
      });
    }

    const inventoryItem = await Inventory.findById(req.params.id);

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    if (inventoryItem.quantity < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${inventoryItem.quantity} ${inventoryItem.unit}`
      });
    }

    // Use the model method to reduce stock
    await inventoryItem.updateStock(quantity, 'subtract');

    res.status(200).json({
      success: true,
      message: `Successfully used ${quantity} ${inventoryItem.unit} of ${inventoryItem.ingredientName}`,
      data: inventoryItem
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Admin
exports.deleteInventoryItem = async (req, res) => {
  try {
    const inventoryItem = await Inventory.findByIdAndDelete(req.params.id);

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Inventory item deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get inventory statistics
// @route   GET /api/inventory/stats
// @access  Admin
exports.getInventoryStats = async (req, res) => {
  try {
    const totalItems = await Inventory.countDocuments();
    const lowStockCount = await Inventory.countDocuments({ status: 'Low Stock' });
    const outOfStockCount = await Inventory.countDocuments({ status: 'Out of Stock' });
    const inStockCount = await Inventory.countDocuments({ status: 'In Stock' });

    // Calculate total inventory value
    const allItems = await Inventory.find({});
    const totalValue = allItems.reduce((sum, item) => {
      return sum + (item.quantity * item.pricePerUnit);
    }, 0);

    // Group by category
    const itemsByCategory = await Inventory.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalItems,
        inStockCount,
        lowStockCount,
        outOfStockCount,
        totalInventoryValue: totalValue.toFixed(2),
        itemsByCategory
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};