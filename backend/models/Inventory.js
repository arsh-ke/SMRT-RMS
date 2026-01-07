// Inventory model for ingredient stock management
const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  ingredientName: {
    type: String,
    required: [true, 'Please provide ingredient name'],
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please provide category'],
    enum: ['Vegetables', 'Meat', 'Dairy', 'Spices', 'Grains', 'Beverages', 'Others'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Please provide quantity'],
    min: 0
  },
  unit: {
    type: String,
    required: [true, 'Please provide unit'],
    enum: ['kg', 'grams', 'liters', 'ml', 'pieces', 'packets'],
    trim: true
  },
  minStockLevel: {
    type: Number,
    required: [true, 'Please provide minimum stock level'],
    min: 0,
    default: 10
  },
  pricePerUnit: {
    type: Number,
    required: [true, 'Please provide price per unit'],
    min: 0
  },
  supplier: {
    type: String,
    trim: true,
    default: 'Unknown'
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['In Stock', 'Low Stock', 'Out of Stock'],
    default: 'In Stock'
  }
}, {
  timestamps: true
});

// Automatically update status based on quantity
inventorySchema.pre('save', function() {
  if (this.quantity === 0) {
    this.status = 'Out of Stock';
  } else if (this.quantity <= this.minStockLevel) {
    this.status = 'Low Stock';
  } else {
    this.status = 'In Stock';
  }
});

// Method to check if ingredient is low or out of stock
inventorySchema.methods.isLowStock = function() {
  return this.quantity <= this.minStockLevel;
};

// Method to update stock quantity
inventorySchema.methods.updateStock = async function(amount, operation = 'add') {
  if (operation === 'add') {
    this.quantity += amount;
    this.lastRestocked = Date.now();
  } else if (operation === 'subtract') {
    this.quantity = Math.max(0, this.quantity - amount);
  }
  return await this.save();
};

module.exports = mongoose.model('Inventory', inventorySchema);