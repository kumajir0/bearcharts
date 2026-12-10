const AppError = require('../../utils/AppError');
const { env } = require('../../config/env');
const backtestService = require('../backtest/backtest.service');
const { buildContext } = require('./contextBuilder');
const { buildMessages } = require('./prompt');
const openai = require('./openai');

// Tests swap in a fake client so they are free and repeatable.
let client = openai;
function setClient(fake) {
  client = fake ?? openai;
}

function isAvailable() {
  return client !== openai || Boolean(env.openaiKey);
}

// Runs the backtest again on the server, so nobody can feed the advisor
// made-up results, then opens the model's answer as a stream of text.
async function openAnswer({ config, question, history }, signal) {
  if (!isAvailable()) throw new AppError(503, 'AI_UNAVAILABLE', 'The AI advisor is not available right now.');
  const result = await backtestService.runDca(config);
  const messages = buildMessages(buildContext(config, result), question, history);
  return client.openStream({ messages, signal });
}

module.exports = { openAnswer, isAvailable, setClient };
