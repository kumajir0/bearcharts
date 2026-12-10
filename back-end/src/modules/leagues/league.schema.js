const { z } = require('zod');
const { symbol, date } = require('../prices/prices.schema');
const { strategySchema } = require('../backtest/backtest.schema');

const createLeagueSchema = z
  .object({
    name: z.string({ message: 'Name your league.' }).trim().min(1, 'Name your league.').max(60, 'Use 60 characters or fewer.'),
    symbol,
    startDate: date,
    endDate: date,
  })
  .refine((d) => d.endDate > d.startDate, { path: ['endDate'], message: 'The end date must be after the start date.' });

const joinLeagueSchema = z.object({
  inviteCode: z
    .string({ message: 'Enter an invite code.' })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8}$/, 'Invite codes have 8 letters and numbers.'),
});

module.exports = { createLeagueSchema, joinLeagueSchema, entrySchema: strategySchema };
