const jwt = require('jsonwebtoken');
const { env } = require('../../config/env');

const ACCESS_TTL = '15m';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const REFRESH_COOKIE = 'refreshToken';

// The two tokens use different secrets, so one cannot be used as the other.
function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'access' }, env.jwtSecret, { expiresIn: ACCESS_TTL });
}

function signRefreshToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'refresh' }, env.jwtRefreshSecret, { expiresIn: REFRESH_TTL_MS / 1000 });
}

function verify(token, secret, type) {
  try {
    const payload = jwt.verify(token, secret);
    return payload.type === type ? payload.sub : null;
  } catch {
    return null;
  }
}

const verifyAccessToken = (token) => verify(token, env.jwtSecret, 'access');
const verifyRefreshToken = (token) => verify(token, env.jwtRefreshSecret, 'refresh');

function cookieOptions() {
  return { httpOnly: true, sameSite: 'lax', secure: env.isProduction, path: '/api/auth' };
}

function setRefreshCookie(res, userId) {
  res.cookie(REFRESH_COOKIE, signRefreshToken(userId), { ...cookieOptions(), maxAge: REFRESH_TTL_MS });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, cookieOptions());
}

module.exports = {
  REFRESH_COOKIE,
  signAccessToken,
  verifyAccessToken,
  verifyRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
};
