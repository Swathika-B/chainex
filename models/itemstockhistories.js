const mongoose = require('mongoose');

const itemStockHistorySchema = new mongoose.Schema({
  itemStockId: mongoose.Schema.Types.ObjectId,
  itemId: mongoose.Schema.Types.ObjectId,
  variantId: mongoose.Schema.Types.ObjectId,
  warehouseId: mongoose.Schema.Types.ObjectId,
  stockLimit: String,
  reorderLevel: String,
  availableStock: String,
  replacementStock: { type: String, default: null },
  damagedStock: String,
  reason: { type: String, default: null },
  comment: { type: String, default: null },
  type: String,
  stockStatus: String,
  createdBy: mongoose.Schema.Types.ObjectId,
  createdAt: Date,
  updatedAt: Date
});

module.exports = mongoose.model('ItemStockHistory', itemStockHistorySchema);
