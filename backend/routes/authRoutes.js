// Authentication routes
const express = require('express');
const router = express.Router();
const { login, register } = require('../controllers/authController');

// POST /api/auth/login
router.post('/login', login);

// POST /api/auth/register (For testing - can be restricted later)
router.post('/register', register);

module.exports = router;