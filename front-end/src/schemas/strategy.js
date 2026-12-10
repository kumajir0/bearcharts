import { z } from 'zod';

const num = (label) => z.number({ message: `Enter ${label}.` });
const pct = num('a percentage').gt(0, 'Use a number above 0.');

// Amount, frequency, and the two triggers. Shared by the backtest form and
// league entries.
export const planFields = {
  amount: num('an amount').gt(0, 'The amount must be more than $0.').max(1_000_000, 'Use $1,000,000 or less.'),
  frequency: z.enum(['daily', 'weekly', 'monthly']),
  tpOn: z.boolean(),
  tpThreshold: z.any(),
  tpSell: z.any(),
  slOn: z.boolean(),
  slThreshold: z.any(),
  slSell: z.any(),
};

function checkTriggers(v, ctx) {
  const check = (on, field, schema) => {
    if (!on) return;
    const r = schema.safeParse(v[field]);
    if (!r.success) ctx.addIssue({ code: 'custom', path: [field], message: r.error.issues[0].message });
  };
  check(v.tpOn, 'tpThreshold', pct.max(10_000, 'Use 10,000 or less.'));
  check(v.tpOn, 'tpSell', pct.max(100, 'Use 100 or less.'));
  check(v.slOn, 'slThreshold', pct.max(99, 'Use 99 or less.'));
  check(v.slOn, 'slSell', pct.max(100, 'Use 100 or less.'));
}

export const planSchema = z.object(planFields).superRefine(checkTriggers);

// `ranges` is { BTC: { from, to }, ... }: the dates we have prices for.
export function makeStrategySchema(ranges) {
  return z
    .object({
      symbol: z.string(),
      startDate: z.string().min(1, 'Pick a start date.'),
      endDate: z.string().min(1, 'Pick an end date.'),
      ...planFields,
    })
    .superRefine((v, ctx) => {
      checkTriggers(v, ctx);
      const range = ranges[v.symbol];
      if (range?.from) {
        const msg = `Pick a date from ${range.from} to ${range.to}.`;
        if (v.startDate && (v.startDate < range.from || v.startDate > range.to)) ctx.addIssue({ code: 'custom', path: ['startDate'], message: msg });
        if (v.endDate && (v.endDate < range.from || v.endDate > range.to)) ctx.addIssue({ code: 'custom', path: ['endDate'], message: msg });
      }
      if (v.startDate && v.endDate && v.endDate <= v.startDate) {
        ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'The end date must be after the start date.' });
      }
    });
}

export const PLAN_DEFAULTS = {
  amount: 100,
  frequency: 'weekly',
  tpOn: false,
  tpThreshold: 30,
  tpSell: 50,
  slOn: false,
  slThreshold: 20,
  slSell: 100,
};

// Form values -> the API's { amount, frequency, triggers }.
export function toPlan(v) {
  const triggers = {
    takeProfit: v.tpOn ? { threshold: v.tpThreshold, sellPercent: v.tpSell } : null,
    stopLoss: v.slOn ? { threshold: v.slThreshold, sellPercent: v.slSell } : null,
  };
  return {
    amount: v.amount,
    frequency: v.frequency,
    triggers: triggers.takeProfit || triggers.stopLoss ? triggers : null,
  };
}

export function toBacktestConfig(v) {
  return { symbol: v.symbol, startDate: v.startDate, endDate: v.endDate, ...toPlan(v) };
}

// The API's config -> form values.
export function fromConfig(c) {
  const tp = c.triggers?.takeProfit;
  const sl = c.triggers?.stopLoss;
  return {
    ...PLAN_DEFAULTS,
    ...(c.symbol && { symbol: c.symbol, startDate: c.startDate, endDate: c.endDate }),
    amount: c.amount,
    frequency: c.frequency,
    tpOn: Boolean(tp),
    tpThreshold: tp?.threshold ?? PLAN_DEFAULTS.tpThreshold,
    tpSell: tp?.sellPercent ?? PLAN_DEFAULTS.tpSell,
    slOn: Boolean(sl),
    slThreshold: sl?.threshold ?? PLAN_DEFAULTS.slThreshold,
    slSell: sl?.sellPercent ?? PLAN_DEFAULTS.slSell,
  };
}

// API field names -> form field names, for server validation errors.
export const SERVER_FIELD_MAP = {
  'triggers.takeProfit.threshold': 'tpThreshold',
  'triggers.takeProfit.sellPercent': 'tpSell',
  'triggers.stopLoss.threshold': 'slThreshold',
  'triggers.stopLoss.sellPercent': 'slSell',
};
