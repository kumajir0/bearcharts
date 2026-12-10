const { z } = require('zod');
const { SYMBOL_LIST } = require('./symbols');
const { isValidDate } = require('../../utils/dates');

const symbol = z.enum(SYMBOL_LIST, { message: `Choose one of: ${SYMBOL_LIST.join(', ')}.` });
const date = z
  .string({ message: 'Enter a date.' })
  .refine(isValidDate, 'Enter a real date as YYYY-MM-DD.');

const pricesQuery = z
  .object({ symbol, from: date, to: date })
  .refine((q) => q.from <= q.to, { path: ['to'], message: 'The end date must not be before the start date.' });

const rangeQuery = z.object({ symbol });

module.exports = { symbol, date, pricesQuery, rangeQuery };
