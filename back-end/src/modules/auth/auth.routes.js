const { Router } = require('express');
const validate = require('../../middleware/validate');
const rateLimit = require('../../middleware/rateLimit');
const AppError = require('../../utils/AppError');
const User = require('../users/user.model');
const { registerSchema, loginSchema } = require('./auth.schema');
const authService = require('./auth.service');
const tokens = require('./tokens');

const router = Router();
const limitAttempts = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

function sendSession(res, user, status = 200) {
  tokens.setRefreshCookie(res, user.id);
  res.status(status).json({ user, accessToken: tokens.signAccessToken(user.id) });
}

router.post('/register', limitAttempts, validate(registerSchema), async (req, res) => {
  sendSession(res, await authService.register(req.body), 201);
});

router.post('/login', limitAttempts, validate(loginSchema), async (req, res) => {
  sendSession(res, await authService.login(req.body));
});

// Called on page load: the access token lives only in memory, so the browser
// sends the HttpOnly refresh cookie to get a new one.
router.post('/refresh', async (req, res) => {
  const userId = tokens.verifyRefreshToken(req.cookies?.[tokens.REFRESH_COOKIE] || '');
  const user = userId && (await User.findById(userId));
  if (!user) {
    tokens.clearRefreshCookie(res);
    throw new AppError(401, 'UNAUTHORIZED', 'Your session has ended. Please log in again.');
  }
  sendSession(res, user);
});

router.post('/logout', (req, res) => {
  tokens.clearRefreshCookie(res);
  res.status(204).end();
});

module.exports = router;
