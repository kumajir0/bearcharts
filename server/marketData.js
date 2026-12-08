
const COINS = { BTC: 'bitcoin', ETH: 'ethereum' };
const cache = new Map();
const ONE_HOUR = 60 * 60 * 1000;

async function getBars(symbol, startDate, endDate) {
  const coin = COINS[symbol];
  if (!coin) throw new Error(`We don't support ${symbol} yet.`);

  // 1. reuse saved data if we fetched this recently!!
  const key = `${coin}:${startDate}:${endDate}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.savedAt < ONE_HOUR) return hit.bars;

  // 2. otherwise ask CoinGecko,
  const url =
    `https://api.coingecko.com/api/v3/coins/${coin}/market_chart/range` +
    `?vs_currency=usd&from=${startDate}&to=${endDate}&interval=daily`;
  const res = await fetch(url, {
    headers: { 'x-cg-demo-api-key': process.env.COINGECKO_API_KEY },
  });
  if (!res.ok) throw new Error(`CoinGecko error ${res.status}`);
  const data = await res.json();

  // 3. one price per calendar day (a Map drops the duplicate dates)
  const byDay = new Map();
  for (const [ms, price] of data.prices) {
    byDay.set(new Date(ms).toISOString().slice(0, 10), price);
  }
  const days = [...byDay.entries()].sort(([a], [b]) => (a < b ? -1 : 1));

  // 4. turn closes into candles: open = yesterday's close
  const bars = days.map(([time, close], i) => {
    const open = i === 0 ? close : days[i - 1][1];
    return { time, open, high: Math.max(open, close), low: Math.min(open, close), close };
  });

  cache.set(key, { bars, savedAt: Date.now() });
  return bars;
}

module.exports = { getBars };