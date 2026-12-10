const { Router } = require('express');
const validate = require('../../middleware/validate');
const { createLeagueSchema, joinLeagueSchema, entrySchema } = require('./league.schema');
const leagueService = require('./league.service');

// Every route here needs a login: app.js adds requireAuth.
const router = Router();

router.get('/', async (req, res) => {
  res.json({ leagues: await leagueService.list(req.userId) });
});

router.post('/', validate(createLeagueSchema), async (req, res) => {
  res.status(201).json({ league: await leagueService.create(req.userId, req.body) });
});

router.post('/join', validate(joinLeagueSchema), async (req, res) => {
  res.json({ league: await leagueService.join(req.userId, req.body.inviteCode) });
});

router.put('/:id/entry', validate(entrySchema), async (req, res) => {
  res.json({ entry: await leagueService.submitEntry(req.userId, req.params.id, req.body) });
});

router.get('/:id/leaderboard', async (req, res) => {
  res.json(await leagueService.leaderboard(req.userId, req.params.id));
});

module.exports = router;
