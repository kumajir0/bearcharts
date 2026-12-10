// Builds the Express app without listening, so tests can use it.
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const { env } = require('./config/env');
const requireAuth = require('./middleware/requireAuth');
const errorHandler = require('./middleware/errorHandler');
const AppError = require('./utils/AppError');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(cors({ origin: env.clientUrl, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  app.get('/api/health', (req, res) => {
    const db = mongoose.connection.readyState === 1 ? 'up' : 'down';
    res.status(db === 'up' ? 200 : 503).json({ status: db === 'up' ? 'ok' : 'degraded', db });
  });

  app.use('/api/auth', require('./modules/auth/auth.routes'));
  app.use('/api/users', requireAuth, require('./modules/users/users.routes'));
  app.use('/api/prices', require('./modules/prices/prices.routes'));
  app.use('/api/backtest', require('./modules/backtest/backtest.routes'));
  app.use('/api/leagues', requireAuth, require('./modules/leagues/league.routes'));

  app.use('/api', () => {
    throw new AppError(404, 'NOT_FOUND', 'There is no such API endpoint.');
  });
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
