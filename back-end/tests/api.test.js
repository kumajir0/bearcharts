// End-to-end API tests against a throwaway MongoDB.
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.COINGECKO_API_KEY = 'unused';

const { createApp } = require('../src/app');
const Price = require('../src/modules/prices/price.model');
const { updateSymbol } = require('../src/jobs/updatePrices');
const { addDays } = require('../src/utils/dates');

let mongo;
let app;

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('test'));
  await Price.init();
  app = createApp();
  // 100 days of BTC that rise 1% a day from $100.
  const docs = [];
  for (let i = 0; i < 100; i++) {
    const c = 100 * 1.01 ** i;
    docs.push({ symbol: 'BTC', date: addDays('2026-01-01', i), open: c, high: c, low: c, close: c });
  }
  await Price.insertMany(docs);
});

test.after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

async function signUp(email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ firstName: 'Test', lastName: email.split('@')[0], email, password: 'password123' });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return { token: res.body.accessToken, cookie: res.headers['set-cookie'], user: res.body.user };
}

const auth = (t) => ({ Authorization: `Bearer ${t}` });

test('health', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.db, 'up');
});

test('accounts: register, login, refresh, profile, logout', async () => {
  const { token, cookie, user } = await signUp('ana@example.com');
  assert.equal(user.passwordHash, undefined);
  assert.match(cookie[0], /refreshToken=.*HttpOnly/i);

  const dup = await request(app).post('/api/auth/register')
    .send({ firstName: 'A', lastName: 'B', email: 'ANA@example.com', password: 'password123' });
  assert.equal(dup.status, 409);

  const wrongPw = await request(app).post('/api/auth/login').send({ email: 'ana@example.com', password: 'nope-nope' });
  const wrongEmail = await request(app).post('/api/auth/login').send({ email: 'who@example.com', password: 'nope-nope' });
  assert.equal(wrongPw.status, 401);
  assert.deepEqual(wrongPw.body, wrongEmail.body);

  const login = await request(app).post('/api/auth/login').send({ email: 'ana@example.com', password: 'password123' });
  assert.equal(login.status, 200);

  const refresh = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
  assert.equal(refresh.status, 200);
  assert.ok(refresh.body.accessToken);
  assert.equal((await request(app).post('/api/auth/refresh')).status, 401);

  // A refresh token cannot be used as an access token.
  const refreshToken = cookie[0].split(';')[0].split('=')[1];
  assert.equal((await request(app).get('/api/users/me').set(auth(refreshToken))).status, 401);

  const me = await request(app).get('/api/users/me').set(auth(token));
  assert.equal(me.body.user.email, 'ana@example.com');

  const badPw = await request(app).patch('/api/users/me').set(auth(token))
    .send({ currentPassword: 'wrong-password', newPassword: 'newpassword1' });
  assert.equal(badPw.status, 400);
  assert.ok(badPw.body.error.fields.currentPassword);

  const upd = await request(app).patch('/api/users/me').set(auth(token))
    .send({ firstName: 'Anna', currentPassword: 'password123', newPassword: 'newpassword1' });
  assert.equal(upd.status, 200);
  assert.equal(upd.body.user.firstName, 'Anna');
  assert.equal((await request(app).post('/api/auth/login').send({ email: 'ana@example.com', password: 'newpassword1' })).status, 200);

  const out = await request(app).post('/api/auth/logout');
  assert.equal(out.status, 204);
  assert.match(out.headers['set-cookie'][0], /refreshToken=;/);
});

test('validation errors name the fields', async () => {
  const res = await request(app).post('/api/backtest/dca')
    .send({ symbol: 'DOGE', amount: -5, frequency: 'hourly', startDate: '2026-02-30', endDate: '2026-01-01' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  for (const f of ['symbol', 'amount', 'frequency', 'startDate']) assert.ok(res.body.error.fields[f], f);
});

test('backtest: dates outside the stored prices are rejected', async () => {
  const res = await request(app).post('/api/backtest/dca')
    .send({ symbol: 'BTC', amount: 100, frequency: 'weekly', startDate: '2025-06-01', endDate: '2026-02-01' });
  assert.equal(res.status, 400);
  assert.match(res.body.error.fields.startDate, /2026-01-01 to 2026-04-10/);
});

test('backtest: plain and with triggers', async () => {
  const res = await request(app).post('/api/backtest/dca').send({
    symbol: 'BTC', amount: 100, frequency: 'weekly', startDate: '2026-01-01', endDate: '2026-04-10',
    triggers: { takeProfit: { threshold: 30, sellPercent: 50 }, stopLoss: null },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.prices.length, 100);
  assert.equal(res.body.plain.summary.purchases, 15);
  assert.equal(res.body.plain.trades.length, 0);
  assert.ok(res.body.withTriggers.trades.length >= 1);

  const noTriggers = await request(app).post('/api/backtest/dca').send({
    symbol: 'BTC', amount: 100, frequency: 'weekly', startDate: '2026-01-01', endDate: '2026-04-10',
  });
  assert.equal(noTriggers.body.withTriggers, null);
});

test('prices endpoints', async () => {
  const range = await request(app).get('/api/prices/range?symbol=BTC');
  assert.deepEqual(range.body, { symbol: 'BTC', from: '2026-01-01', to: '2026-04-10' });
  const prices = await request(app).get('/api/prices?symbol=BTC&from=2026-01-01&to=2026-01-05');
  assert.equal(prices.body.prices.length, 5);
  assert.equal(prices.body.prices[0]._id, undefined);
});

test('saved backtests are private', async () => {
  const a = await signUp('a@example.com');
  const b = await signUp('b@example.com');
  const config = { symbol: 'BTC', amount: 50, frequency: 'daily', startDate: '2026-01-01', endDate: '2026-02-01' };

  assert.equal((await request(app).get('/api/backtest/history')).status, 401);

  const saved = await request(app).post('/api/backtest/history').set(auth(a.token))
    .send({ name: 'Daily $50', config, summary: { roi: 9999 } });
  assert.equal(saved.status, 201);
  assert.equal(saved.body.item.summary.plain.purchases, 32);
  assert.equal(saved.body.item.summary.roi, undefined);

  const listB = await request(app).get('/api/backtest/history').set(auth(b.token));
  assert.equal(listB.body.items.length, 0);
  const delB = await request(app).delete(`/api/backtest/history/${saved.body.item.id}`).set(auth(b.token));
  assert.equal(delB.status, 404);

  const listA = await request(app).get('/api/backtest/history').set(auth(a.token));
  assert.equal(listA.body.items.length, 1);
  const delA = await request(app).delete(`/api/backtest/history/${saved.body.item.id}`).set(auth(a.token));
  assert.equal(delA.status, 204);
  assert.equal((await request(app).delete('/api/backtest/history/not-an-id').set(auth(a.token))).status, 404);
});

test('leagues: create, join, submit, leaderboard, privacy', async () => {
  const owner = await signUp('owner@example.com');
  const friend = await signUp('friend@example.com');
  const outsider = await signUp('outsider@example.com');

  const created = await request(app).post('/api/leagues').set(auth(owner.token))
    .send({ name: 'Bears', symbol: 'BTC', startDate: '2026-01-01', endDate: '2026-04-01' });
  assert.equal(created.status, 201);
  const { id, inviteCode } = created.body.league;
  assert.match(inviteCode, /^[A-Z0-9]{8}$/);

  const bad = await request(app).post('/api/leagues/join').set(auth(friend.token)).send({ inviteCode: 'ZZZZZZZZ' });
  assert.equal(bad.status, 404);

  for (let i = 0; i < 2; i++) {
    const j = await request(app).post('/api/leagues/join').set(auth(friend.token)).send({ inviteCode: inviteCode.toLowerCase() });
    assert.equal(j.status, 200);
    assert.equal(j.body.league.memberCount, 2);
  }

  // The browser cannot choose the asset, dates, or score.
  const e1 = await request(app).put(`/api/leagues/${id}/entry`).set(auth(owner.token))
    .send({ amount: 100, frequency: 'monthly', roi: 1e9, symbol: 'ETH', startDate: '2026-03-01' });
  assert.equal(e1.status, 200);
  assert.ok(e1.body.entry.roi < 100);
  await request(app).put(`/api/leagues/${id}/entry`).set(auth(friend.token)).send({ amount: 10, frequency: 'daily' });
  // Replacing an entry keeps one per member.
  await request(app).put(`/api/leagues/${id}/entry`).set(auth(friend.token)).send({ amount: 20, frequency: 'daily' });

  const lbOwner = await request(app).get(`/api/leagues/${id}/leaderboard`).set(auth(owner.token));
  const lbFriend = await request(app).get(`/api/leagues/${id}/leaderboard`).set(auth(friend.token));
  assert.equal(lbOwner.status, 200);
  assert.equal(lbOwner.body.entries.length, 2);
  assert.deepEqual(lbOwner.body.entries.map((e) => e.user.id), lbFriend.body.entries.map((e) => e.user.id));
  assert.ok(lbOwner.body.entries[0].roi >= lbOwner.body.entries[1].roi);
  assert.equal(lbFriend.body.entries.find((e) => e.isYou).amount, 20);

  assert.equal((await request(app).get(`/api/leagues/${id}/leaderboard`).set(auth(outsider.token))).status, 404);
  assert.equal((await request(app).put(`/api/leagues/${id}/entry`).set(auth(outsider.token)).send({ amount: 1, frequency: 'daily' })).status, 404);
  assert.equal((await request(app).get('/api/leagues').set(auth(outsider.token))).body.leagues.length, 0);
  assert.equal((await request(app).get('/api/leagues').set(auth(friend.token))).body.leagues.length, 1);
});

test('price job: loads missing days once, skips today, never duplicates', async () => {
  const now = Date.UTC(2026, 5, 15, 12);
  const calls = [];
  const fetchCandles = async (coin, from, to) => {
    calls.push([from, to]);
    const out = [];
    for (let d = from; d <= to; d = addDays(d, 1)) out.push({ date: d, open: 1, high: 2, low: 0.5, close: 1.5 });
    return out;
  };
  const saved = await updateSymbol('ETH', { now, fetchCandles, pauseMs: 0 });
  assert.equal(saved, 364);
  assert.deepEqual(calls[0], ['2025-06-16', '2025-09-13']);
  assert.equal(calls.at(-1)[1], '2026-06-14');
  assert.equal(await updateSymbol('ETH', { now, fetchCandles, pauseMs: 0 }), 0);
  assert.equal(await Price.countDocuments({ symbol: 'ETH' }), 364);
  assert.equal(await Price.countDocuments({ symbol: 'ETH', date: '2026-06-15' }), 0);
  // An empty response saves nothing and keeps what we have.
  assert.equal(await updateSymbol('ETH', { now: now + 86_400_000, fetchCandles: async () => [], pauseMs: 0 }), 0);
  assert.equal(await Price.countDocuments({ symbol: 'ETH' }), 364);
});
