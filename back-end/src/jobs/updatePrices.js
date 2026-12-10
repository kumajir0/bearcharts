// Loads daily candles from CoinGecko into MongoDB.
// - First load: the past year, in chunks of 90 days.
// - Daily update: every full day after the newest stored one.
// Today is skipped because its candle is not finished. Saving is an upsert on
// symbol + date, so running this twice changes nothing.

const Price = require('../modules/prices/price.model');
const { fetchDailyCandles } = require('../modules/prices/coingecko');
const { SYMBOLS } = require('../modules/prices/symbols');
const { addDays, todayUTC } = require('../utils/dates');

const CHUNK_DAYS = 90;
const PAUSE_MS = 2_000;
const EVERY_MS = 6 * 60 * 60 * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function updateSymbol(symbol, { now = Date.now(), fetchCandles = fetchDailyCandles, pauseMs = PAUSE_MS } = {}) {
  const today = todayUTC(now);
  const yesterday = addDays(today, -1);
  const earliest = addDays(today, -364); // the free API serves the past 365 days

  const newest = await Price.findOne({ symbol }).sort({ date: -1 }).select('date').lean();
  let from = newest ? addDays(newest.date, 1) : earliest;
  if (from < earliest) from = earliest;

  let saved = 0;
  for (let start = from; start <= yesterday; start = addDays(start, CHUNK_DAYS)) {
    if (saved > 0 || start !== from) await sleep(pauseMs);
    let end = addDays(start, CHUNK_DAYS - 1);
    if (end > yesterday) end = yesterday;
    const candles = await fetchCandles(SYMBOLS[symbol], start, end);
    // Never replace stored prices with an empty response.
    if (!candles.length) continue;
    await Price.bulkWrite(
      candles.map((c) => ({
        updateOne: { filter: { symbol, date: c.date }, update: { $set: { ...c, symbol } }, upsert: true },
      })),
    );
    saved += candles.length;
  }
  return saved;
}

let running = false;

async function updateAllPrices(options) {
  if (running) return;
  running = true;
  try {
    for (const symbol of Object.keys(SYMBOLS)) {
      try {
        const saved = await updateSymbol(symbol, options);
        if (saved) console.log(`Prices: saved ${saved} ${symbol} candles`);
      } catch (err) {
        // A failed update keeps the prices we already have.
        console.error(`Prices: ${symbol} update failed: ${err.message}`);
      }
    }
  } finally {
    running = false;
  }
}

// Runs on server start (free hosting may have slept) and then every 6 hours.
function startPriceJob() {
  updateAllPrices();
  return setInterval(updateAllPrices, EVERY_MS).unref();
}

module.exports = { updateSymbol, updateAllPrices, startPriceJob };

// `npm run seed` runs this file directly.
if (require.main === module) {
  const { loadEnv, env } = require('../config/env');
  const { connectDb, disconnectDb } = require('../config/db');
  (async () => {
    loadEnv();
    await connectDb(env.mongoUri);
    await updateAllPrices();
    await disconnectDb();
  })().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
