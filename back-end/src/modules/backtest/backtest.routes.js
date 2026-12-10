const { Router } = require('express');
const validate = require('../../middleware/validate');
const requireAuth = require('../../middleware/requireAuth');
const { dcaSchema, saveHistorySchema } = require('./backtest.schema');
const backtestService = require('./backtest.service');
const historyService = require('./history.service');

const router = Router();

router.post('/dca', validate(dcaSchema), async (req, res) => {
  res.json(await backtestService.runDca(req.body));
});

router.get('/history', requireAuth, async (req, res) => {
  res.json({ items: await historyService.list(req.userId) });
});

router.post('/history', requireAuth, validate(saveHistorySchema), async (req, res) => {
  res.status(201).json({ item: await historyService.save(req.userId, req.body) });
});

router.delete('/history/:id', requireAuth, async (req, res) => {
  await historyService.remove(req.userId, req.params.id);
  res.status(204).end();
});

module.exports = router;
