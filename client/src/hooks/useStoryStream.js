import { useRef } from 'react';

export function useStoryStream() {
  const abortRef = useRef(null);

  async function startStream({ ancestorId, momentId, storyType }, onDelta, onDone, onError) {
    // Abort any in-flight stream
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ancestorId, momentId, storyType }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error || `HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep incomplete last line

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          if (raw === '[DONE]') {
            onDone();
            return;
          }
          try {
            const { delta, error } = JSON.parse(raw);
            if (error) throw new Error(error);
            if (delta) onDelta(delta);
          } catch (parseErr) {
            // ignore malformed SSE lines
          }
        }
      }
      onDone();
    } catch (err) {
      if (err.name !== 'AbortError') {
        onError(err);
      }
    }
  }

  function abort() {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }

  return { startStream, abort };
}
