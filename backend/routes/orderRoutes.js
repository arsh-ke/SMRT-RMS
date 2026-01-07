// Order routes
const express = require('express');
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  getTodayOrders,
  getOrder,
  updateOrderStatus
} = require('../controllers/orderController');

// POST /api/orders - Create order
router.post('/', createOrder);

// GET /api/orders - Get all orders
router.get('/', getAllOrders);

// GET /api/orders/today - Get today's orders (must be before /:id route)
router.get('/today', getTodayOrders);

// GET /api/orders/:id - Get single order
router.get('/:id', getOrder);

// PUT /api/orders/:id/status - Update order status
router.put('/:id/status', updateOrderStatus);

module.exports = router;