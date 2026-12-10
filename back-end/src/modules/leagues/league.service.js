const crypto = require('node:crypto');
const mongoose = require('mongoose');
const League = require('./league.model');
const AppError = require('../../utils/AppError');
const pricesService = require('../prices/prices.service');
const { runBacktest } = require('../backtest/engine');

// No 0/O or 1/I, so codes are easy to read aloud.
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function newInviteCode() {
  return Array.from(crypto.randomBytes(8), (b) => CODE_CHARS[b % CODE_CHARS.length]).join('');
}

const notFound = () => new AppError(404, 'NOT_FOUND', 'That league was not found.');

function summarize(league, userId) {
  const myEntry = league.entries.find((e) => String(e.userId._id ?? e.userId) === String(userId));
  return {
    id: String(league._id),
    name: league.name,
    symbol: league.symbol,
    startDate: league.startDate,
    endDate: league.endDate,
    inviteCode: league.inviteCode,
    memberCount: league.memberIds.length,
    entryCount: league.entries.length,
    isOwner: String(league.ownerId) === String(userId),
    hasEntry: Boolean(myEntry),
  };
}

async function create(userId, { name, symbol, startDate, endDate }) {
  await pricesService.assertInRange(symbol, startDate, endDate);
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const league = await League.create({
        name, symbol, startDate, endDate,
        inviteCode: newInviteCode(),
        ownerId: userId,
        memberIds: [userId],
      });
      return summarize(league, userId);
    } catch (err) {
      if (err.code !== 11000) throw err; // the code was taken: try another
    }
  }
  throw new Error('Could not create a unique invite code.');
}

async function list(userId) {
  const leagues = await League.find({ memberIds: userId }).sort({ createdAt: -1 });
  return leagues.map((l) => summarize(l, userId));
}

// Joining twice has no extra effect.
async function join(userId, inviteCode) {
  const league = await League.findOneAndUpdate(
    { inviteCode },
    { $addToSet: { memberIds: userId } },
    { returnDocument: 'after' },
  );
  if (!league) {
    throw new AppError(404, 'NOT_FOUND', 'No league has that invite code.', { inviteCode: 'No league has that invite code.' });
  }
  return summarize(league, userId);
}

// Non-members get the same 404 as a league that does not exist.
async function findForMember(userId, id) {
  if (!mongoose.isValidObjectId(id)) throw notFound();
  const league = await League.findOne({ _id: id, memberIds: userId });
  if (!league) throw notFound();
  return league;
}

// Only the amount, frequency, and triggers come from the member. The asset
// and dates are the league's, and the score is calculated here.
async function submitEntry(userId, id, { amount, frequency, triggers }) {
  const league = await findForMember(userId, id);
  const { symbol, startDate, endDate } = league;
  const prices = await pricesService.getPrices(symbol, startDate, endDate);
  if (prices.length < 2) throw new AppError(503, 'PRICES_LOADING', 'Prices for this league are not available yet.');

  const { summary } = runBacktest(prices, { amount, frequency, startDate, endDate, triggers });
  const entry = {
    userId: new mongoose.Types.ObjectId(String(userId)),
    amount, frequency, triggers: triggers ?? null,
    roi: summary.roi,
    maxDrawdown: summary.maxDrawdown,
    finalValue: summary.finalValue,
    totalInvested: summary.totalInvested,
    submittedAt: new Date(),
  };

  // Replace the member's entry, or add one. Each member has one entry.
  const replaced = await League.updateOne(
    { _id: league._id, 'entries.userId': entry.userId },
    { $set: { 'entries.$': entry } },
  );
  if (!replaced.matchedCount) {
    await League.updateOne(
      { _id: league._id, memberIds: entry.userId, 'entries.userId': { $ne: entry.userId } },
      { $push: { entries: entry } },
    );
  }
  return { ...entry, userId: String(entry.userId) };
}

// Highest ROI first; ties go to the lower max drawdown.
async function leaderboard(userId, id) {
  const league = await findForMember(userId, id);
  await league.populate('entries.userId', 'firstName lastName');
  const entries = league.entries
    .filter((e) => e.userId) // a deleted user
    .map((e) => ({
      user: { id: String(e.userId._id), name: `${e.userId.firstName} ${e.userId.lastName}` },
      isYou: String(e.userId._id) === String(userId),
      amount: e.amount,
      frequency: e.frequency,
      triggers: e.triggers,
      roi: e.roi,
      maxDrawdown: e.maxDrawdown,
      finalValue: e.finalValue,
      totalInvested: e.totalInvested,
      submittedAt: e.submittedAt,
    }))
    .sort((a, b) => b.roi - a.roi || a.maxDrawdown - b.maxDrawdown)
    .map((e, i) => ({ rank: i + 1, ...e }));
  return { league: summarize(league, userId), entries };
}

module.exports = { create, list, join, submitEntry, leaderboard };
