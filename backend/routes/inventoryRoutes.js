// Inventory routes
const express = require('express');
const router = express.Router();
const {
  createInventoryItem,
  getAllInventoryItems,
  getInventoryItem,
  getLowStockItems,
  getExpiringItems,
  updateInventoryItem,
  restockInventoryItem,
  useInventoryItem,
  deleteInventoryItem,
  getInventoryStats
} = require('../controllers/inventoryController');

// IMPORTANT: Specific routes MUST come BEFORE dynamic :id routes

// GET /api/inventory/stats - Get inventory statistics
router.get('/stats', getInventoryStats);

// GET /api/inventory/alerts/low-stock - Get low stock items
router.get('/alerts/low-stock', getLowStockItems);

// GET /api/inventory/alerts/expiring - Get expiring items
router.get('/alerts/expiring', getExpiringItems);

// POST /api/inventory - Create inventory item
router.post('/', createInventoryItem);

// GET /api/inventory - Get all inventory items
router.get('/', getAllInventoryItems);

// PUT /api/inventory/:id/restock - Restock inventory (add stock)
router.put('/:id/restock', restockInventoryItem);

// PUT /api/inventory/:id/use - Use inventory (reduce stock)
router.put('/:id/use', useInventoryItem);

// GET /api/inventory/:id - Get single inventory item
router.get('/:id', getInventoryItem);

// PUT /api/inventory/:id - Update inventory item
router.put('/:id', updateInventoryItem);

// DELETE /api/inventory/:id - Delete inventory item
router.delete('/:id', deleteInventoryItem);

module.exports = router;