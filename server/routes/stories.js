const express = require('express');
const router = express.Router();
const { randomUUID } = require('crypto');
const store = require('../lib/store');
const { streamStory } = require('../lib/anthropicClient');

// GET /api/stories — list generated stories for session
router.get('/', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const stories = store.getStories(sessionId);
  res.json({ stories });
});

// GET /api/stories/:id — get a single story
router.get('/:id', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const story = store.getStory(sessionId, req.params.id);
  if (!story) return res.status(404).json({ error: 'Story not found' });

  res.json({ story });
});

// POST /api/stories/generate — stream story generation for a single candidate (SSE)
// Body: { candidateId }
router.post('/generate', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  console.log(`[stories] generate request — session: ${sessionId?.slice(0, 8)}…, candidateId: ${req.body?.candidateId}`);

  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const { candidateId } = req.body;
  if (!candidateId) return res.status(400).json({ error: 'Missing candidateId' });

  const candidate = store.getCandidate(sessionId, candidateId);
  if (!candidate) {
    console.log(`[stories] candidate ${candidateId} not found. session has ${store.getCandidates(sessionId).length} candidates.`);
    return res.status(404).json({ error: 'Candidate not found' });
  }

  const ancestor = store.getAncestor(sessionId);

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  store.updateCandidate(sessionId, candidateId, { status: 'generating' });

  let fullContent = '';

  await streamStory(
    candidate,
    ancestor,
    (delta) => {
      fullContent += delta;
      res.write(`data: ${JSON.stringify({ delta })}\n\n`);
    },
    () => {
      const storyId = randomUUID();
      const story = store.addStory(sessionId, {
        id: storyId,
        candidateId,
        title: candidate.title,
        content: fullContent,
        storyType: candidate.storyType,
        ancestorName: ancestor?.name || null,
        images: [],
        createdAt: new Date().toISOString(),
      });
      store.updateCandidate(sessionId, candidateId, { status: 'generated', storyId });
      res.write(`data: ${JSON.stringify({ done: true, storyId, story })}\n\n`);
      res.end();
    },
    (err) => {
      console.error('[stories] Stream error:', err);
      store.updateCandidate(sessionId, candidateId, { status: 'pending' });
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  );
});

module.exports = router;
