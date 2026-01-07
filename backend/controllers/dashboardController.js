// Dashboard controller for analytics and statistics
const Order = require('../models/Order');
const Payment = require('../models/Payment');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Admin
exports.getDashboardStats = async (req, res) => {
  try {
    // Get today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Total orders today
    const totalOrders = await Order.countDocuments({
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    // Pending orders (not yet paid)
    const pendingOrders = await Order.countDocuments({
      status: { $nin: ['Paid'] },
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    // Total revenue today (sum of completed payments)
    const payments = await Payment.find({
      paymentStatus: 'Completed',
      paymentTime: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    const totalRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0);

    // Recent orders (last 10 orders)
    const recentOrders = await Order.find({})
      .populate('items.menuItemId')
      .sort({ createdAt: -1 })
      .limit(10);

    // Additional stats
    const ordersByStatus = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startOfDay,
            $lte: endOfDay
          }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        pendingOrders,
        totalRevenue: totalRevenue.toFixed(2),
        ordersByStatus,
        recentOrders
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