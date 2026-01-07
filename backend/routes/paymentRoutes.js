// Payment routes
const express = require('express');
const router = express.Router();
const {
  createPayment,
  getAllPayments,
  getPayment
} = require('../controllers/paymentController');

// POST /api/payments - Create payment
router.post('/', createPayment);

// GET /api/payments - Get all payments
router.get('/', getAllPayments);

// GET /api/payments/:id - Get single payment
router.get('/:id', getPayment);

module.exports = router;