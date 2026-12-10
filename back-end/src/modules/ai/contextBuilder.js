// Turns a backtest into a short summary for the model. The full timeline and
// price history would cost money and distract it, so it gets the settings,
// both summaries, up to 20 sells, about 12 timeline points, and a few price
// facts. Nothing about the user is included.

const round = (n) => (typeof n === 'number' ? Math.round(n * 100) / 100 : n);

function roundAll(obj) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, round(v)]));
}

function sample(points, count) {
  if (points.length <= count) return points;
  const step = (points.length - 1) / (count - 1);
  return Array.from({ length: count }, (_, i) => points[Math.round(i * step)]);
}

function priceFacts(prices) {
  if (!prices.length) return null;
  let high = prices[0];
  let low = prices[0];
  for (const p of prices) {
    if (p.close > high.close) high = p;
    if (p.close < low.close) low = p;
  }
  const first = prices[0];
  const last = prices[prices.length - 1];
  return {
    firstClose: { date: first.date, price: round(first.close) },
    lastClose: { date: last.date, price: round(last.close) },
    highestClose: { date: high.date, price: round(high.close) },
    lowestClose: { date: low.date, price: round(low.close) },
    priceChangePercent: round(((last.close - first.close) / first.close) * 100),
  };
}

function buildContext(config, result) {
  const main = result.withTriggers ?? result.plain;
  return {
    strategy: config,
    prices: priceFacts(result.prices),
    withoutTriggers: roundAll(result.plain.summary),
    withTriggers: result.withTriggers ? roundAll(result.withTriggers.summary) : null,
    triggeredSells: main.trades.slice(0, 20).map(roundAll),
    triggeredSellCount: main.trades.length,
    timeline: sample(main.timeline, 12).map(roundAll),
  };
}

module.exports = { buildContext, sample };
