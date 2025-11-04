const mongoose = require('mongoose');

const itemStockSchema = new mongoose.Schema({
  type: String,
  stockType: String,
  itemId: mongoose.Schema.Types.ObjectId,
  variantId: mongoose.Schema.Types.ObjectId,
  warehouseId: mongoose.Schema.Types.ObjectId,
  stockLimit: String,
  reorderLevel: String,
  availableStock: String,
  replacementStock: { type: String, default: null },
  damagedStock: String,
  latestReason: String,
  latestComment: String,
  stockStatus: String,
  createdBy: mongoose.Schema.Types.ObjectId,
  updatedBy: mongoose.Schema.Types.ObjectId,
  createdAt: Date,
  updatedAt: Date
});

module.exports = mongoose.model('ItemStock', itemStockSchema);
