const mongoose = require('mongoose');
const History = require('./history.model');
const AppError = require('../../utils/AppError');
const { runDca } = require('./backtest.service');

async function list(userId) {
  return History.find({ userId }).sort({ createdAt: -1 }).limit(200);
}

// The server runs the backtest again, so the saved stats are always ours.
async function save(userId, { name, config }) {
  const result = await runDca(config);
  return History.create({
    userId,
    name,
    config,
    summary: { plain: result.plain.summary, withTriggers: result.withTriggers?.summary ?? null },
  });
}

// Another user's backtest gets the same 404 as one that does not exist.
async function remove(userId, id) {
  const deleted = mongoose.isValidObjectId(id) && (await History.findOneAndDelete({ _id: id, userId }));
  if (!deleted) throw new AppError(404, 'NOT_FOUND', 'That saved backtest was not found.');
}

module.exports = { list, save, remove };
