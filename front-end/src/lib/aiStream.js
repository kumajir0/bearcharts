import { apiRaw, ApiError, throwIfError } from './apiClient';

// Asks the advisor and calls onToken with each piece of the answer as it
// arrives. The browser's EventSource only supports GET, so this reads the
// server-sent events from fetch() instead. Resolves when the answer is done.
export async function streamAnswer({ config, question, history, signal, onToken }) {
  const res = await throwIfError(
    await apiRaw('/ai/analyze', { method: 'POST', body: { config, question, history }, signal }),
  );
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    // One chunk can hold half an event or several: events end with a blank line.
    const events = buffer.split('\n\n');
    buffer = events.pop();
    for (const raw of events) {
      const event = raw.match(/^event: (.*)$/m)?.[1];
      const data = JSON.parse(raw.match(/^data: (.*)$/m)?.[1] ?? '{}');
      if (event === 'token') onToken(data.text);
      else if (event === 'error') throw new ApiError(502, data);
      else if (event === 'done') return;
    }
  }
  throw new ApiError(502, { code: 'AI_FAILED', message: 'The advisor stopped before finishing. Try again.' });
}
