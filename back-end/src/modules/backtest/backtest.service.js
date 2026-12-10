const pricesService = require('../prices/prices.service');
const { runBacktest } = require('./engine');

// Runs a single-asset DCA backtest from stored prices. Returns the plain plan
// and, when a trigger is set, the same plan with triggers.
async function runDca(config) {
  const { symbol, startDate, endDate, amount, frequency, triggers } = config;
  await pricesService.assertInRange(symbol, startDate, endDate);
  const prices = await pricesService.getPrices(symbol, startDate, endDate);
  const base = { amount, frequency, startDate, endDate };
  return {
    prices,
    plain: runBacktest(prices, { ...base, triggers: null }),
    withTriggers: triggers ? runBacktest(prices, { ...base, triggers }) : null,
  };
}

module.exports = { runDca };
