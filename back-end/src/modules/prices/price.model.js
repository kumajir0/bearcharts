const mongoose = require('mongoose');

// One daily candle. `date` is a 'YYYY-MM-DD' UTC day.
const priceSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true },
    date: { type: String, required: true },
    open: { type: Number, required: true },
    high: { type: Number, required: true },
    low: { type: Number, required: true },
    close: { type: Number, required: true },
  },
  { versionKey: false },
);

priceSchema.index({ symbol: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Price', priceSchema);
