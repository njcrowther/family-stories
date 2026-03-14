import { useRef } from 'react';
import { useApp } from '../context/AppContext';

export function useStoryStream() {
  const { state } = useApp();
  const abortRef = useRef(null);

  async function startStream({ candidateId }, onDelta, onDone, onError) {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/stories/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': state.sessionId,
        },
        body: JSON.stringify({ candidateId }),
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
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          try {
            const { delta, done: isDone, storyId, story, error } = JSON.parse(raw);
            if (error) throw new Error(error);
            if (delta) onDelta(delta);
            if (isDone) {
              onDone({ storyId, story });
              return;
            }
          } catch (parseErr) {
            // ignore malformed SSE lines
          }
        }
      }
      onDone({});
    } catch (err) {
      if (err.name !== 'AbortError') onError(err);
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
