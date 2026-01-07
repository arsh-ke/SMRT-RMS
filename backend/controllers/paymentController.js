// Payment controller for handling billing and payments
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const Table = require('../models/Table');

// @desc    Create payment and complete order
// @route   POST /api/payments
// @access  Staff/Admin
exports.createPayment = async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;

    // Validate input
    if (!orderId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Please provide order ID and payment method'
      });
    }

    // Check if order exists
    const order = await Order.findById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if payment already exists for this order
    const existingPayment = await Payment.findOne({ orderId });
    
    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: 'Payment already exists for this order'
      });
    }

    // Create payment
    const payment = await Payment.create({
      orderId: order._id,
      amount: order.totalAmount,
      paymentMethod,
      paymentStatus: 'Completed'
    });

    // Update order status to "Paid"
    order.status = 'Paid';
    await order.save();

    // Free up the table
    const table = await Table.findOne({ tableNumber: order.tableNumber });
    if (table) {
      table.status = 'Available';
      await table.save();
    }

    res.status(201).json({
      success: true,
      message: 'Payment completed successfully',
      data: payment
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Admin
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate({
        path: 'orderId',
        populate: { path: 'items.menuItemId' }
      })
      .sort({ paymentTime: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Staff/Admin
exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({
        path: 'orderId',
        populate: { path: 'items.menuItemId' }
      });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};