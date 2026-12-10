const { Router } = require('express');
const validate = require('../../middleware/validate');
const { pricesQuery, rangeQuery } = require('./prices.schema');
const pricesService = require('./prices.service');
const { SYMBOL_LIST } = require('./symbols');

const router = Router();

// GET /api/prices?symbol=BTC&from=2026-01-01&to=2026-06-30
router.get('/', validate(pricesQuery, 'query'), async (req, res) => {
  const { symbol, from, to } = req.validQuery;
  res.json({ symbol, prices: await pricesService.getPrices(symbol, from, to) });
});

// GET /api/prices/range?symbol=BTC -> the first and last stored dates
router.get('/range', validate(rangeQuery, 'query'), async (req, res) => {
  res.json(await pricesService.getRange(req.validQuery.symbol));
});

// GET /api/prices/symbols -> every asset and its stored date range
router.get('/symbols', async (req, res) => {
  res.json({ symbols: await Promise.all(SYMBOL_LIST.map((s) => pricesService.getRange(s))) });
});

module.exports = router;
