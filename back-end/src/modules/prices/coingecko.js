const { env } = require('../../config/env');
const { fromMs, toMs, addDays, DAY_MS } = require('../../utils/dates');

const BASE = 'https://api.coingecko.com/api/v3';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Groups hourly [ms, price] points into daily candles:
// first = open, highest = high, lowest = low, last = close.
function toDailyCandles(points, fromDate, toDate) {
  const byDay = new Map();
  for (const [ms, price] of [...points].sort((a, b) => a[0] - b[0])) {
    const date = fromMs(ms);
    if (date < fromDate || date > toDate) continue;
    const c = byDay.get(date);
    if (!c) byDay.set(date, { date, open: price, high: price, low: price, close: price });
    else {
      c.high = Math.max(c.high, price);
      c.low = Math.min(c.low, price);
      c.close = price;
    }
  }
  return [...byDay.values()];
}

// Hourly prices for full UTC days fromDate..toDate (at most 90 days, the
// longest range the free API returns hourly).
async function fetchDailyCandles(coinId, fromDate, toDate, { retries = 3 } = {}) {
  const from = toMs(fromDate) / 1000;
  const to = (toMs(addDays(toDate, 1)) - 1000) / 1000;
  if ((to - from) * 1000 > 90 * DAY_MS) throw new Error('Ask CoinGecko for 90 days or fewer at a time.');

  const url = `${BASE}/coins/${coinId}/market_chart/range?vs_currency=usd&from=${from}&to=${to}`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      headers: { 'x-cg-demo-api-key': env.coingeckoKey, accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status === 429 && attempt < retries) {
      await sleep(30_000 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`CoinGecko returned ${res.status} for ${coinId} ${fromDate}..${toDate}`);
    const data = await res.json();
    return toDailyCandles(data.prices || [], fromDate, toDate);
  }
}

module.exports = { fetchDailyCandles, toDailyCandles };
