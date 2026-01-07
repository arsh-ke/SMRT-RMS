// Order controller with automatic status update logic
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');

// Helper function to automatically update order status
// This simulates the cooking and serving process
const autoUpdateOrderStatus = async (orderId) => {
  try {
    // After 2 minutes, change from "Placed" to "Preparing"
    setTimeout(async () => {
      const order = await Order.findById(orderId);
      if (order && order.status === 'Placed') {
        order.status = 'Preparing';
        await order.save();
        console.log(`Order ${order.orderNumber} is now Preparing`);
        
        // After another 5 minutes, change to "Ready"
        setTimeout(async () => {
          const orderReady = await Order.findById(orderId);
          if (orderReady && orderReady.status === 'Preparing') {
            orderReady.status = 'Ready';
            await orderReady.save();
            console.log(`Order ${orderReady.orderNumber} is now Ready`);
          }
        }, 5 * 60 * 1000); // 5 minutes
      }
    }, 2 * 60 * 1000); // 2 minutes
  } catch (error) {
    console.error('Error in auto status update:', error);
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Staff/Admin
exports.createOrder = async (req, res) => {
  try {
    const { tableNumber, items } = req.body;

    // Validate input
    if (!tableNumber || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide table number and items'
      });
    }

    // Check if items is an array
    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Items must be an array. Example: "items": [{ "menuItemId": "...", "quantity": 2 }]'
      });
    }

    // Check if table exists
    const table = await Table.findOne({ tableNumber });
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    // Calculate total amount and validate menu items
    let totalAmount = 0;
    const orderItems = [];

    for (let item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: `Menu item with id ${item.menuItemId} not found`
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${menuItem.name} is not available`
        });
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        menuItemId: menuItem._id,
        quantity: item.quantity,
        price: menuItem.price
      });
    }

    // Generate order number
    const orderCount = await Order.countDocuments();
    const orderNumber = `ORD${String(orderCount + 1).padStart(5, '0')}`;

    // Create order
    const order = await Order.create({
      orderNumber,
      tableNumber,
      items: orderItems,
      totalAmount,
      status: 'Placed'
    });

    // Update table status to Occupied
    table.status = 'Occupied';
    await table.save();

    // Populate menu item details
    await order.populate('items.menuItemId');

    // Start automatic status update process
    autoUpdateOrderStatus(order._id);

    res.status(201).json({
      success: true,
      message: 'Order created successfully. Status will update automatically.',
      data: order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Staff/Admin
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('items.menuItemId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get today's orders
// @route   GET /api/orders/today
// @access  Staff/Admin
exports.getTodayOrders = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const orders = await Order.find({
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    })
      .populate('items.menuItemId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Staff/Admin
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.menuItemId');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update order status (System controlled - for marking as Served after bill)
// @route   PUT /api/orders/:id/status
// @access  Staff/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Only allow manual update to "Served" (when bill is generated)
    // Other statuses are handled automatically
    if (status === 'Served' && order.status === 'Ready') {
      order.status = status;
      await order.save();

      res.status(200).json({
        success: true,
        message: 'Order marked as served',
        data: order
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid status transition. Order status is updated automatically.'
      });
    }

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};