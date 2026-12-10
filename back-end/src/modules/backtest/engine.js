// The backtest engine: a pure function. Prices and a strategy in, a result
// out. No database, network, or current date, so it is easy to test.
// The rules are in doc/requirements.md, section 6.

const BigNumber = require('bignumber.js');
const { addDays, addMonthsClamped, daysBetween } = require('../../utils/dates');

const BN = BigNumber.clone({ DECIMAL_PLACES: 30 });
const ZERO = new BN(0);
const ONE = new BN(1);
const COOLDOWN_DAYS = 30;

// The k-th scheduled purchase date, always counted from the start date.
function scheduledDate(startDate, frequency, k) {
  if (frequency === 'daily') return addDays(startDate, k);
  if (frequency === 'weekly') return addDays(startDate, 7 * k);
  if (frequency === 'monthly') return addMonthsClamped(startDate, k);
  throw new Error(`Unknown frequency: ${frequency}`);
}

/**
 * @param {Array<{date: string, close: number}>} prices daily candles, sorted by date
 * @param {object} strategy
 * @param {number} strategy.amount USD per purchase
 * @param {'daily'|'weekly'|'monthly'} strategy.frequency
 * @param {string} [strategy.startDate] defaults to the first price date
 * @param {string} [strategy.endDate] defaults to the last price date
 * @param {{takeProfit?: {threshold, sellPercent}|null, stopLoss?: {threshold, sellPercent}|null}} [strategy.triggers]
 */
function runBacktest(prices, strategy) {
  const { amount, frequency } = strategy;
  const startDate = strategy.startDate ?? prices[0]?.date;
  const endDate = strategy.endDate ?? prices[prices.length - 1]?.date;
  const takeProfit = strategy.triggers?.takeProfit || null;
  const stopLoss = strategy.triggers?.stopLoss || null;
  const days = prices.filter((p) => p.date >= startDate && p.date <= endDate);

  const perPurchase = new BN(amount);
  let units = ZERO; // units held now
  let basis = ZERO; // what was paid for the units held now
  let cash = ZERO; // proceeds from sales, kept as cash
  let invested = ZERO;
  let unitsBought = ZERO;
  let realized = ZERO;

  // Drawdown index: starts at 1 on the first purchase day and moves only with
  // the market, so deposits cannot hide a loss.
  let index = null;
  let peakIndex = ONE;
  let maxDrawdown = ZERO;
  let previousValue = ZERO;

  let k = 0;
  let nextPurchase = startDate;
  let lastSaleDate = null;

  const timeline = [];
  const buys = [];
  const trades = [];

  for (const day of days) {
    const price = new BN(day.close);

    // 1. Drawdown, from the value before today's purchase.
    if (index !== null && previousValue.gt(0)) {
      const before = units.times(price).plus(cash);
      index = index.times(before).div(previousValue);
      if (index.gt(peakIndex)) peakIndex = index;
      const drawdown = ONE.minus(index.div(peakIndex));
      if (drawdown.gt(maxDrawdown)) maxDrawdown = drawdown;
    }

    // 2. Buy on schedule. A missing price day moves the purchase to the next day we have.
    if (day.date >= nextPurchase) {
      const bought = perPurchase.div(price);
      units = units.plus(bought);
      unitsBought = unitsBought.plus(bought);
      basis = basis.plus(perPurchase);
      invested = invested.plus(perPurchase);
      buys.push({ date: day.date, price: day.close, units: bought.toNumber() });
      if (index === null) index = ONE;
      while (nextPurchase <= day.date) nextPurchase = scheduledDate(startDate, frequency, ++k);
    }

    // 3. Triggers: every day, comparing the close with the average cost of
    //    the units held. Both pause for 30 days after a sale.
    const coolingDown = lastSaleDate !== null && daysBetween(lastSaleDate, day.date) <= COOLDOWN_DAYS;
    if (units.gt(0) && !coolingDown) {
      const marketValue = units.times(price);
      let hit = null;
      // value >= basis × (1 + t/100) is the same as price >= avgCost × (1 + t/100),
      // without dividing.
      if (takeProfit && marketValue.gte(basis.times(new BN(100).plus(takeProfit.threshold)).div(100))) {
        hit = { type: 'takeProfit', rule: takeProfit };
      } else if (stopLoss && marketValue.lte(basis.times(new BN(100).minus(stopLoss.threshold)).div(100))) {
        hit = { type: 'stopLoss', rule: stopLoss };
      }
      if (hit) {
        const share = new BN(hit.rule.sellPercent).div(100);
        const sold = units.times(share);
        const proceeds = sold.times(price);
        const cost = basis.times(share);
        units = units.minus(sold);
        basis = basis.minus(cost);
        cash = cash.plus(proceeds);
        realized = realized.plus(proceeds.minus(cost));
        lastSaleDate = day.date;
        trades.push({
          date: day.date,
          type: hit.type,
          price: day.close,
          units: sold.toNumber(),
          proceeds: proceeds.toNumber(),
          profit: proceeds.minus(cost).toNumber(),
        });
      }
    }

    // 4. Record the value: units held plus cash, so a sale is not a loss.
    const value = units.times(price).plus(cash);
    timeline.push({ date: day.date, value: value.toNumber(), invested: invested.toNumber() });
    previousValue = value;
  }

  const finalValue = timeline.length ? new BN(timeline[timeline.length - 1].value) : ZERO;
  return {
    summary: {
      totalInvested: invested.toNumber(),
      finalValue: finalValue.toNumber(),
      roi: invested.gt(0) ? finalValue.minus(invested).div(invested).times(100).toNumber() : 0,
      purchases: buys.length,
      averageCost: unitsBought.gt(0) ? invested.div(unitsBought).toNumber() : 0,
      maxDrawdown: maxDrawdown.times(100).toNumber(),
      realizedProfit: realized.toNumber(),
      cash: cash.toNumber(),
      units: units.toNumber(),
    },
    timeline,
    buys,
    trades,
  };
}

module.exports = { runBacktest, scheduledDate, COOLDOWN_DAYS };
