// Client-side Gemini helper. This file never touches the API key — it only
// talks to our own /api/gemini-stream edge function, which holds the secret.

const SYSTEM_INSTRUCTION = {
  parts: [
    {
      text: 'You are Instant AI, a fast, friendly, and precise assistant. Format answers in clean Markdown — use fenced code blocks with a language tag for any code, use tables for tabular data, and keep prose concise.',
    },
  ],
};

function toGeminiContents(history) {
  return history
    .filter((m) => m.content && m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
}

/**
 * Streams a reply from Gemini via our edge function.
 * @param {Object} opts
 * @param {string} opts.model
 * @param {Array}  opts.history - prior chat messages including the latest user message
 * @param {AbortSignal} opts.signal
 * @param {(delta: string) => void} opts.onToken
 */
export async function streamGeminiReply({ model, history, signal, onToken }) {
  const response = await fetch('/api/gemini-stream', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal,
    body: JSON.stringify({
      model,
      contents: toGeminiContents(history),
      systemInstruction: SYSTEM_INSTRUCTION,
    }),
  });

  if (!response.ok || !response.body) {
    let message = `Request failed (${response.status})`;
    try {
      const errJson = await response.json();
      message = errJson.error || message;
    } catch {
      /* ignore parse failure */
    }
    throw new Error(message);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE frames are separated by a blank line; each frame may contain
    // multiple "data: ..." lines, but Gemini sends one JSON object per event.
    const frames = buffer.split('\n\n');
    buffer = frames.pop() ?? '';

    for (const frame of frames) {
      const line = frame.split('\n').find((l) => l.startsWith('data:'));
      if (!line) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;

      try {
        const parsed = JSON.parse(jsonStr);
        const text = parsed?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
        if (text) onToken(text);
      } catch {
        // Partial/incomplete JSON chunk — skip, next read() will complete it.
      }
    }
  }
}
