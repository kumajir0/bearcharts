const { Router } = require('express');
const validate = require('../../middleware/validate');
const { updateMeSchema } = require('./users.schema');
const usersService = require('./users.service');

const router = Router();

router.get('/me', async (req, res) => {
  res.json({ user: await usersService.getMe(req.userId) });
});

router.patch('/me', validate(updateMeSchema), async (req, res) => {
  res.json({ user: await usersService.updateMe(req.userId, req.body) });
});

module.exports = router;
