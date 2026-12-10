const test = require('node:test');
const assert = require('node:assert/strict');
const d = require('../src/utils/dates');
const { toDailyCandles } = require('../src/modules/prices/coingecko');

test('dates are UTC calendar days', () => {
  assert.equal(d.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(d.daysBetween('2026-01-01', '2026-03-01'), 59);
  assert.ok(d.isValidDate('2028-02-29'));
  assert.ok(!d.isValidDate('2026-02-29'));
  assert.ok(!d.isValidDate('2026-1-01'));
  assert.equal(d.todayUTC(Date.UTC(2026, 0, 1, 23, 59)), '2026-01-01');
});

test('hourly prices become daily candles', () => {
  const h = (day, hour) => Date.UTC(2026, 0, day, hour);
  const candles = toDailyCandles(
    [[h(1, 2), 11], [h(1, 0), 10], [h(1, 5), 15], [h(1, 9), 8], [h(1, 23), 12], [h(2, 0), 20], [h(3, 0), 30]],
    '2026-01-01',
    '2026-01-02',
  );
  assert.deepEqual(candles, [
    { date: '2026-01-01', open: 10, high: 15, low: 8, close: 12 },
    { date: '2026-01-02', open: 20, high: 20, low: 20, close: 20 },
  ]);
});
