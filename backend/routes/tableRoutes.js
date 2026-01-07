// Table routes
const express = require('express');
const router = express.Router();
const {
  createTable,
  getAllTables,
  getTable,
  updateTable,
  deleteTable
} = require('../controllers/tableController');

// POST /api/tables - Create table
router.post('/', createTable);

// GET /api/tables - Get all tables
router.get('/', getAllTables);

// GET /api/tables/:id - Get single table
router.get('/:id', getTable);

// PUT /api/tables/:id - Update table
router.put('/:id', updateTable);

// DELETE /api/tables/:id - Delete table
router.delete('/:id', deleteTable);

module.exports = router;