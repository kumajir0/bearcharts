const test = require('node:test');
const assert = require('node:assert/strict');
const { runBacktest, scheduledDate } = require('../src/modules/backtest/engine');
const { addDays } = require('../src/utils/dates');

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

// One candle per day from `start`, with the given closing prices.
function series(closes, start = '2026-01-01') {
  return closes.map((c, i) => ({ date: addDays(start, i), open: c, high: c, low: c, close: c }));
}

const TP_30_50 = { takeProfit: { threshold: 30, sellPercent: 50 }, stopLoss: null };

test('worked example: plain DCA', () => {
  const r = runBacktest(series([100, 80, 120, 150, 90]), { amount: 100, frequency: 'daily' });
  const s = r.summary;
  assert.equal(s.totalInvested, 500);
  close(s.units, 4.861111111);
  close(s.finalValue, 437.5);
  close(s.roi, -12.5);
  close(s.averageCost, 102.857142857);
  close(s.maxDrawdown, 40);
  assert.equal(s.cash, 0);
  assert.equal(s.purchases, 5);
  assert.equal(r.trades.length, 0);
});

test('worked example: take-profit sells 50% at +30%', () => {
  const r = runBacktest(series([100, 80, 120, 150, 90]), { amount: 100, frequency: 'daily', triggers: TP_30_50 });
  const s = r.summary;
  assert.equal(s.totalInvested, 500);
  close(s.units, 2.986111111);
  close(s.cash, 281.25);
  close(s.finalValue, 550);
  close(s.roi, 10);
  close(s.averageCost, 102.857142857);
  close(s.maxDrawdown, 20);
  close(s.realizedProfit, 81.25);
  assert.equal(r.trades.length, 1);
  const [t] = r.trades;
  assert.equal(t.date, '2026-01-04');
  assert.equal(t.type, 'takeProfit');
  close(t.units, 1.875);
  close(t.proceeds, 281.25);
  close(t.profit, 81.25);
});

test('a gain exactly at the threshold sells', () => {
  // Buy 1 unit at 100, then the price is exactly 130.
  const r = runBacktest(series([100, 130]), { amount: 100, frequency: 'monthly', triggers: TP_30_50 });
  assert.equal(r.trades.length, 1);
  assert.equal(r.trades[0].date, '2026-01-02');
});

test('a loss exactly at the stop-loss threshold sells', () => {
  const r = runBacktest(series([100, 80]), {
    amount: 100, frequency: 'monthly',
    triggers: { takeProfit: null, stopLoss: { threshold: 20, sellPercent: 100 } },
  });
  assert.equal(r.trades.length, 1);
  assert.equal(r.trades[0].type, 'stopLoss');
  close(r.trades[0].profit, -20);
  close(r.summary.finalValue, 80);
});

test('selling 100%, then buying again', () => {
  const closes = [100, 200, ...Array(40).fill(200)];
  const r = runBacktest(series(closes), {
    amount: 100, frequency: 'weekly',
    triggers: { takeProfit: { threshold: 50, sellPercent: 100 }, stopLoss: null },
  });
  assert.equal(r.trades[0].date, '2026-01-02');
  close(r.trades[0].units, 1);
  // After the sale, buying continues on schedule from new money.
  const after = r.buys.filter((b) => b.date > '2026-01-02');
  assert.ok(after.length > 0);
  assert.equal(r.buys.length, 6); // Jan 1, 8, 15, 22, 29, Feb 5
  close(r.summary.cash, 200);
  close(r.summary.units, 5 * 0.5);
});

test('no second sale during the 30-day cooldown', () => {
  // The price doubles and stays there. The Feb 1 purchase leaves a 33% gain,
  // but the first day the triggers can fire again is Feb 2 (31 days after Jan 2).
  const closes = [100, ...Array(60).fill(200)];
  const r = runBacktest(series(closes), { amount: 100, frequency: 'monthly', triggers: TP_30_50 });
  assert.deepEqual(r.trades.map((t) => t.date), ['2026-01-02', '2026-02-02']);
});

test('a trigger on a day with no purchase', () => {
  const r = runBacktest(series([100, 110, 120, 140]), { amount: 100, frequency: 'weekly', triggers: TP_30_50 });
  assert.equal(r.buys.length, 1);
  assert.equal(r.trades.length, 1);
  assert.equal(r.trades[0].date, '2026-01-04');
});

test('monthly purchases that start on January 31', () => {
  assert.equal(scheduledDate('2026-01-31', 'monthly', 1), '2026-02-28');
  assert.equal(scheduledDate('2026-01-31', 'monthly', 2), '2026-03-31');
  assert.equal(scheduledDate('2028-01-31', 'monthly', 1), '2028-02-29');
  const prices = series(Array(100).fill(10), '2026-01-31');
  const r = runBacktest(prices, { amount: 10, frequency: 'monthly' });
  assert.deepEqual(r.buys.map((b) => b.date), ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
});

test('weekly means every 7 days from the start date', () => {
  const r = runBacktest(series(Array(15).fill(1)), { amount: 1, frequency: 'weekly' });
  assert.deepEqual(r.buys.map((b) => b.date), ['2026-01-01', '2026-01-08', '2026-01-15']);
});

test('a missing price day moves the purchase to the next day we have', () => {
  const prices = series([10, 10, 10, 10, 10, 10, 10, 10, 10]).filter((p) => p.date !== '2026-01-08');
  const r = runBacktest(prices, { amount: 10, frequency: 'weekly' });
  assert.deepEqual(r.buys.map((b) => b.date), ['2026-01-01', '2026-01-09']);
});

test('start and end dates are included', () => {
  const r = runBacktest(series([1, 2, 3, 4, 5]), {
    amount: 1, frequency: 'daily', startDate: '2026-01-02', endDate: '2026-01-04',
  });
  assert.deepEqual(r.timeline.map((p) => p.date), ['2026-01-02', '2026-01-03', '2026-01-04']);
});

test('with no triggers, the result matches plain DCA', () => {
  const prices = series([100, 90, 130, 70, 110, 160]);
  const a = runBacktest(prices, { amount: 50, frequency: 'daily' });
  const b = runBacktest(prices, { amount: 50, frequency: 'daily', triggers: { takeProfit: null, stopLoss: null } });
  assert.deepEqual(a, b);
});

test('an empty price list', () => {
  const r = runBacktest([], { amount: 100, frequency: 'daily' });
  assert.deepEqual(r.timeline, []);
  assert.equal(r.summary.totalInvested, 0);
  assert.equal(r.summary.roi, 0);
  assert.equal(r.summary.maxDrawdown, 0);
});

test('max drawdown ignores deposits', () => {
  // Price halves and stays there: daily deposits would hide part of the 50% loss.
  const r = runBacktest(series([100, 50, 50, 50]), { amount: 100, frequency: 'daily' });
  close(r.summary.maxDrawdown, 50);
});
