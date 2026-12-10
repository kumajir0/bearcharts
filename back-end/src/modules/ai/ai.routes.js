const { Router } = require('express');
const validate = require('../../middleware/validate');
const requireAuth = require('../../middleware/requireAuth');
const rateLimit = require('../../middleware/rateLimit');
const { analyzeSchema } = require('./ai.schema');
const aiService = require('./ai.service');

const router = Router();

// Lets the browser hide the advisor when no API key is set.
router.get('/status', (req, res) => {
  res.json({ available: aiService.isAvailable() });
});

const limitQuestions = rateLimit({
  windowMs: 60_000,
  max: 5,
  key: (req) => `ai|${req.userId}`,
  message: 'Too many questions. Try again in a minute.',
});

// Streams the answer as server-sent events: `token` events with
// {"text": "..."}, then `done`, or `error` if it fails after streaming
// started (the status code has been sent by then).
router.post('/analyze', requireAuth, limitQuestions, validate(analyzeSchema), async (req, res) => {
  const controller = new AbortController();
  // Stop the OpenAI request if the user closes the tab or presses Stop.
  res.on('close', () => controller.abort());

  // Login, rate limit, input, backtest, and the OpenAI call are all checked
  // before the first event, so those errors are normal JSON responses.
  let tokens;
  try {
    tokens = await aiService.openAnswer(req.body, controller.signal);
  } catch (err) {
    if (controller.signal.aborted) return; // The user already left.
    throw err;
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  try {
    for await (const text of tokens) send('token', { text });
    send('done', {});
  } catch (err) {
    if (!controller.signal.aborted) {
      console.error('AI stream failed:', err.message);
      send('error', { code: 'AI_FAILED', message: 'The advisor stopped before finishing. Try again.' });
    }
  }
  res.end();
});

module.exports = router;
