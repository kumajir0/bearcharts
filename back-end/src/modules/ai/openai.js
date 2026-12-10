// A small streaming client for OpenAI's Chat Completions API, using fetch so
// no SDK is needed. openStream() checks the response before anything is sent
// to the browser, then returns the answer as an async stream of text.
const AppError = require('../../utils/AppError');
const { env } = require('../../config/env');

async function openStream({ messages, signal }) {
  let res;
  try {
    res = await fetch(`${env.openaiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.openaiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.openaiModel, messages, stream: true, max_completion_tokens: 600 }),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new AppError(502, 'AI_FAILED', 'The advisor could not answer. Try again.');
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error(`OpenAI ${res.status}: ${detail.slice(0, 300)}`);
    throw new AppError(502, 'AI_FAILED', 'The advisor could not answer. Try again.');
  }
  return readTokens(res.body);
}

// OpenAI sends lines like `data: {...}` and ends with `data: [DONE]`.
// A network chunk can hold half a line or several, so keep a buffer.
async function* readTokens(body) {
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return;
      const text = JSON.parse(data).choices?.[0]?.delta?.content;
      if (text) yield text;
    }
  }
}

module.exports = { openStream, readTokens };
