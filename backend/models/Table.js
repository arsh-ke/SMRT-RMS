// Table model for restaurant table management
const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: [true, 'Please provide table number'],
    unique: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['Available', 'Occupied'],
    default: 'Available'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Table', tableSchema);