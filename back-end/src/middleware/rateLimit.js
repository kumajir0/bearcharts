const AppError = require('../utils/AppError');

// A small in-memory limiter: at most `max` requests per `windowMs` for each
// key. Enough for one server; use Redis if there are several.
//
// The key is the IP plus the email in the body. In production every request
// reaches the server through Vercel's proxy, so many users can share one IP;
// adding the email keeps one person's typos from locking out everyone else,
// while repeated guesses at one account are still limited.
module.exports = function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const key = `${req.ip}|${email}`;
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
