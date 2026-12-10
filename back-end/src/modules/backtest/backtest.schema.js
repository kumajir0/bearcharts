const { z } = require('zod');
const { symbol, date } = require('../prices/prices.schema');

const trigger = (maxThreshold) =>
  z
    .object({
      threshold: z
        .number({ message: 'Enter a percentage.' })
        .gt(0, 'Use a number above 0.')
        .max(maxThreshold, `Use ${maxThreshold} or less.`),
      sellPercent: z
        .number({ message: 'Enter a percentage.' })
        .gt(0, 'Use a number above 0.')
        .max(100, 'Use 100 or less.'),
    })
    .nullable()
    .optional();

// The parts of a strategy a league member chooses.
const strategyFields = {
  amount: z
    .number({ message: 'Enter an amount.' })
    .gt(0, 'The amount must be more than $0.')
    .max(1_000_000, 'Use $1,000,000 or less.'),
  frequency: z.enum(['daily', 'weekly', 'monthly'], { message: 'Choose daily, weekly, or monthly.' }),
  triggers: z
    .object({ takeProfit: trigger(10_000), stopLoss: trigger(99) })
    .nullable()
    .optional()
    .transform((t) => (t && (t.takeProfit || t.stopLoss) ? { takeProfit: t.takeProfit ?? null, stopLoss: t.stopLoss ?? null } : null)),
};

const strategySchema = z.object(strategyFields);

const dcaSchema = z
  .object({ symbol, startDate: date, endDate: date, ...strategyFields })
  .refine((d) => d.endDate > d.startDate, { path: ['endDate'], message: 'The end date must be after the start date.' });

const saveHistorySchema = z.object({
  name: z.string({ message: 'Give this backtest a name.' }).trim().min(1, 'Give this backtest a name.').max(80, 'Use 80 characters or fewer.'),
  config: dcaSchema,
});

module.exports = { strategySchema, dcaSchema, saveHistorySchema };
