const { z } = require('zod');
const { dcaSchema } = require('../backtest/backtest.schema');

const analyzeSchema = z.object({
  config: dcaSchema,
  question: z
    .string({ message: 'Type a question.' })
    .trim()
    .min(1, 'Type a question.')
    .max(500, 'Use 500 characters or fewer.'),
  // The last few messages, for follow-up questions. Older ones are dropped.
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(2000) }))
    .max(20)
    .default([])
    .transform((h) => h.slice(-6)),
});

module.exports = { analyzeSchema };
