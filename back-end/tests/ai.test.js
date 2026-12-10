// AI advisor tests with a fake model, so they are free and repeatable.
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.COINGECKO_API_KEY = 'unused';
delete process.env.OPENAI_API_KEY;

const { createApp } = require('../src/app');
const Price = require('../src/modules/prices/price.model');
const aiService = require('../src/modules/ai/ai.service');
const { buildContext } = require('../src/modules/ai/contextBuilder');
const { readTokens } = require('../src/modules/ai/openai');
const { runBacktest } = require('../src/modules/backtest/engine');
const { addDays } = require('../src/utils/dates');

let mongo;
let app;
let token;

const config = { symbol: 'BTC', startDate: '2026-01-01', endDate: '2026-03-01', amount: 100, frequency: 'weekly' };

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('ai'));
  await Price.init();
  app = createApp();
  const docs = [];
  for (let i = 0; i < 100; i++) {
    const c = 100 * 1.01 ** i;
    docs.push({ symbol: 'BTC', date: addDays('2026-01-01', i), open: c, high: c, low: c, close: c });
  }
  await Price.insertMany(docs);
  const res = await request(app).post('/api/auth/register')
    .send({ firstName: 'Ai', lastName: 'User', email: 'ai@example.com', password: 'password123' });
  token = res.body.accessToken;
});

test.after(async () => {
  aiService.setClient(null);
  await mongoose.disconnect();
  await mongo.stop();
});

const auth = { Authorization: () => `Bearer ${token}` };
const ask = (body) => request(app).post('/api/ai/analyze').set('Authorization', auth.Authorization()).send(body);

test('context builder: summaries, at most 12 timeline points, price facts, no user data', () => {
  const prices = Array.from({ length: 60 }, (_, i) => ({ date: addDays('2026-01-01', i), close: 100 + i }));
  const plain = runBacktest(prices, { ...config, triggers: null });
  const ctx = buildContext(config, { prices, plain, withTriggers: null });
  assert.equal(ctx.timeline.length, 12);
  assert.equal(ctx.timeline[0].date, '2026-01-01');
  assert.equal(ctx.timeline.at(-1).date, prices.at(-1).date);
  assert.equal(ctx.withoutTriggers.totalInvested, plain.summary.totalInvested);
  assert.equal(ctx.withTriggers, null);
  assert.equal(ctx.prices.highestClose.price, 159);
  assert.ok(!JSON.stringify(ctx).includes('email'));
});

test('OpenAI stream reader handles split and joined chunks', async () => {
  const line = (t) => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`;
  const whole = line('Hello') + line(' world') + 'data: [DONE]\n\n';
  const enc = new TextEncoder();
  async function* body() {
    yield enc.encode(whole.slice(0, 20));
    yield enc.encode(whole.slice(20));
  }
  const out = [];
  for await (const t of readTokens(body())) out.push(t);
  assert.equal(out.join(''), 'Hello world');
});

test('advisor: hidden without a key, login required', async () => {
  assert.deepEqual((await request(app).get('/api/ai/status')).body, { available: false });
  const noLogin = await request(app).post('/api/ai/analyze').send({ config, question: 'Hi' });
  assert.equal(noLogin.status, 401);
  const noKey = await ask({ config, question: 'What was my ROI?' });
  assert.equal(noKey.status, 503);
  assert.equal(noKey.body.error.code, 'AI_UNAVAILABLE');
});

test('advisor: streams an answer grounded in a backtest the server ran', async () => {
  let seen;
  aiService.setClient({
    openStream: async ({ messages }) => {
      seen = messages;
      return (async function* () {
        yield 'Your ROI ';
        yield 'was positive.';
      })();
    },
  });
  assert.equal((await request(app).get('/api/ai/status')).body.available, true);

  const history = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` }));
  const res = await ask({ config, question: 'What was my ROI?', history });
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /text\/event-stream/);
  assert.match(res.text, /event: token\ndata: {"text":"Your ROI "}/);
  assert.match(res.text, /event: done/);

  // System rules, then the server's own numbers, then the last 6 messages and the question.
  assert.equal(seen[0].role, 'system');
  const data = JSON.parse(seen[1].content.replace(/^[^\n]*\n/, ''));
  const expected = runBacktest(
    (await Price.find({ symbol: 'BTC', date: { $gte: config.startDate, $lte: config.endDate } }).sort('date').lean()),
    { ...config, triggers: null },
  );
  assert.equal(data.withoutTriggers.totalInvested, expected.summary.totalInvested);
  assert.deepEqual(seen.slice(3, -1).map((m) => m.content), ['m4', 'm5', 'm6', 'm7', 'm8', 'm9']);
  assert.equal(seen.at(-1).content, 'What was my ROI?');
});

test('advisor: errors before and after streaming starts', async () => {
  const bad = await ask({ config: { ...config, endDate: '2025-01-01' }, question: 'x'.repeat(501) });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.error.fields.question);

  aiService.setClient({
    openStream: async () => (async function* () {
      yield 'Half an';
      throw new Error('connection reset');
    })(),
  });
  const broken = await ask({ config, question: 'Why?' });
  assert.equal(broken.status, 200);
  assert.match(broken.text, /event: error/);
});

test('advisor: 5 questions a minute per user', async () => {
  aiService.setClient({ openStream: async () => (async function* () { yield 'ok'; })() });
  // Earlier tests used 4 of this user's questions.
  const codes = [];
  for (let i = 0; i < 3; i++) codes.push((await ask({ config, question: 'Hi' })).status);
  assert.deepEqual(codes.slice(0, 1), [200]);
  assert.equal(codes.at(-1), 429);
});
