// Checks the environment, connects to MongoDB, starts the price job, listens.
const { env, loadEnv } = require('./config/env');
const { connectDb } = require('./config/db');
const { createApp } = require('./app');
const { startPriceJob } = require('./jobs/updatePrices');

async function main() {
  loadEnv();
  await connectDb(env.mongoUri);
  createApp().listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}/api`);
  });
  startPriceJob();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
