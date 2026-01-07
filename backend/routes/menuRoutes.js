// Menu routes
const express = require('express');
const router = express.Router();
const {
  createMenuItem,
  getAllMenuItems,
  getMenuItem,
  updateMenuItem,
  deleteMenuItem
} = require('../controllers/menuController');

// POST /api/menu - Create menu item
router.post('/', createMenuItem);

// GET /api/menu - Get all menu items
router.get('/', getAllMenuItems);

// GET /api/menu/:id - Get single menu item
router.get('/:id', getMenuItem);

// PUT /api/menu/:id - Update menu item
router.put('/:id', updateMenuItem);

// DELETE /api/menu/:id - Delete menu item
router.delete('/:id', deleteMenuItem);

module.exports = router;