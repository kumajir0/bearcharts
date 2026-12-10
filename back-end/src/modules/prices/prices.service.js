const Price = require('./price.model');
const AppError = require('../../utils/AppError');

async function getRange(symbol) {
  const [first, last] = await Promise.all([
    Price.findOne({ symbol }).sort({ date: 1 }).select('date').lean(),
    Price.findOne({ symbol }).sort({ date: -1 }).select('date').lean(),
  ]);
  return first ? { symbol, from: first.date, to: last.date } : { symbol, from: null, to: null };
}

async function getPrices(symbol, from, to) {
  return Price.find({ symbol, date: { $gte: from, $lte: to } })
    .sort({ date: 1 })
    .select({ _id: 0, date: 1, open: 1, high: 1, low: 1, close: 1 })
    .lean();
}

// Both dates must fall within the prices we have stored.
async function assertInRange(symbol, startDate, endDate) {
  const range = await getRange(symbol);
  if (!range.from) {
    throw new AppError(503, 'PRICES_LOADING', `${symbol} prices are still loading. Try again in a minute.`);
  }
  const fields = {};
  if (startDate < range.from || startDate > range.to) fields.startDate = `Pick a date from ${range.from} to ${range.to}.`;
  if (endDate < range.from || endDate > range.to) fields.endDate = `Pick a date from ${range.from} to ${range.to}.`;
  if (Object.keys(fields).length) {
    throw new AppError(400, 'VALIDATION_ERROR', `We have ${symbol} prices from ${range.from} to ${range.to}.`, fields);
  }
  return range;
}

module.exports = { getRange, getPrices, assertInRange };
