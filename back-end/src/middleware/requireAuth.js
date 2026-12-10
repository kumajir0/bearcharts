const AppError = require('../utils/AppError');
const { verifyAccessToken } = require('../modules/auth/tokens');

// Accepts "Authorization: Bearer <access token>" and sets req.userId.
module.exports = (req, res, next) => {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  const userId = scheme === 'Bearer' && token ? verifyAccessToken(token) : null;
  if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Please log in.');
  req.userId = userId;
  next();
};
