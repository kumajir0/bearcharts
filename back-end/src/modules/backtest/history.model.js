const mongoose = require('mongoose');

// A saved backtest. Timelines are not stored: they can be recalculated from
// `config` and stored prices.
const historySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    config: { type: Object, required: true },
    summary: {
      plain: { type: Object, required: true },
      withTriggers: { type: Object, default: null },
    },
  },
  { timestamps: true },
);

historySchema.index({ userId: 1, createdAt: -1 });

historySchema.set('toJSON', {
  transform(doc, ret) {
    return { id: String(ret._id), name: ret.name, config: ret.config, summary: ret.summary, createdAt: ret.createdAt };
  },
});

module.exports = mongoose.model('BacktestHistory', historySchema);
