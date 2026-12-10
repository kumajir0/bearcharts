// Reads environment variables once and stops early with a clear message
// if a required one is missing.

const REQUIRED = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET', 'COINGECKO_API_KEY'];

function loadEnv() {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(
      `Missing environment variables: ${missing.join(', ')}. ` +
        'Copy back-end/.env.example to back-end/.env and fill them in.',
    );
  }
  if (process.env.NODE_ENV === 'production' && process.env.MONGODB_URI === 'memory') {
    throw new Error('MONGODB_URI=memory is for development only. Set it to a MongoDB Atlas connection string.');
  }
  if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different.');
  }
}

const env = {
  get port() { return Number(process.env.PORT) || 3001; },
  get clientUrl() { return process.env.CLIENT_URL || 'http://localhost:5173'; },
  get mongoUri() { return process.env.MONGODB_URI; },
  get jwtSecret() { return process.env.JWT_SECRET; },
  get jwtRefreshSecret() { return process.env.JWT_REFRESH_SECRET; },
  get coingeckoKey() { return process.env.COINGECKO_API_KEY; },
  // Optional. Without a key the AI advisor is hidden and the rest still works.
  get openaiKey() { return process.env.OPENAI_API_KEY || ''; },
  get openaiBaseUrl() { return (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''); },
  get openaiModel() { return process.env.OPENAI_MODEL || 'gpt-4.1-mini'; },
  get isProduction() { return process.env.NODE_ENV === 'production'; },
};

module.exports = { env, loadEnv };
