const AppError = require('../utils/AppError');

// A small in-memory limiter: at most `max` requests per `windowMs` for each
// IP. Enough for one server; use Redis if there are several.
module.exports = function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    const entry = hits.get(key);
    if (!entry || now - entry.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
    } else if (++entry.count > max) {
      const minutes = Math.ceil((entry.start + windowMs - now) / 60_000);
      throw new AppError(429, 'TOO_MANY_REQUESTS', `Too many attempts. Try again in ${minutes} minute(s).`);
    }
    if (hits.size > 10_000) hits.clear();
    next();
  };
};
