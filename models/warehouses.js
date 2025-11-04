// models/warehouse.js

const mongoose = require('mongoose');

const POCSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  itemId: mongoose.Schema.Types.ObjectId,  // Added itemId to POC
  isPrimary: { type: Boolean, default: false }
});

const warehouseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  warehouseId: { type: String, required: true, unique: true },
  addressLine: [{ type: String }],
  country: { type: String },
  state: { type: String },
  city: { type: String },
  postalCode: { type: String },
  contactNumbers: [{ type: String }],
  email: { type: String, default: null },
  description: { type: String, default: '' },
  poc: [POCSchema],
  status: { type: String, default: 'ACTIVE' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Warehouse', warehouseSchema);
