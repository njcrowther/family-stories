const express = require('express');
const router = express.Router();
const { randomUUID } = require('crypto');
const db = require('../lib/db');
const { streamStory } = require('../lib/anthropicClient');

// GET /api/stories — list generated stories for session
router.get('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  try {
    const stories = await db.getStories(sessionId);
    res.json({ stories });
  } catch (err) {
    console.error('[stories] GET error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stories/:id — get a single story
router.get('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  try {
    const story = await db.getStory(sessionId, req.params.id);
    if (!story) return res.status(404).json({ error: 'Story not found' });
    res.json({ story });
  } catch (err) {
    console.error('[stories] GET/:id error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/stories/generate — stream story generation for a single candidate (SSE)
// Body: { candidateId }
router.post('/generate', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  console.log(`[stories] generate request — session: ${sessionId?.slice(0, 8)}…, candidateId: ${req.body?.candidateId}`);

  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const { candidateId } = req.body;
  if (!candidateId) return res.status(400).json({ error: 'Missing candidateId' });

  let candidate, ancestor;
  try {
    candidate = await db.getCandidate(sessionId, candidateId);
    if (!candidate) {
      const all = await db.getCandidates(sessionId);
      console.log(`[stories] candidate ${candidateId} not found. session has ${all.length} candidates.`);
      return res.status(404).json({ error: 'Candidate not found' });
    }
    ancestor = await db.getAncestor(sessionId);
  } catch (err) {
    console.error('[stories] DB lookup error:', err);
    return res.status(500).json({ error: err.message });
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  await db.updateCandidate(sessionId, candidateId, { status: 'generating' });

  let fullContent = '';

  await streamStory(
    candidate,
    ancestor,
    (delta) => {
      fullContent += delta;
      res.write(`data: ${JSON.stringify({ delta })}\n\n`);
    },
    async () => {
      try {
        const story = await db.addStory(sessionId, {
          id: randomUUID(),
          candidateId,
          title: candidate.title,
          content: fullContent,
          storyType: candidate.storyType,
          ancestorName: ancestor?.name || null,
          images: [],
          createdAt: new Date().toISOString(),
        });
        await db.updateCandidate(sessionId, candidateId, { status: 'generated', storyId: story.id });
        res.write(`data: ${JSON.stringify({ done: true, storyId: story.id, story })}\n\n`);
      } catch (err) {
        console.error('[stories] Failed to save story:', err);
        res.write(`data: ${JSON.stringify({ error: 'Failed to save story' })}\n\n`);
      }
      res.end();
    },
    async (err) => {
      console.error('[stories] Stream error:', err);
      await db.updateCandidate(sessionId, candidateId, { status: 'pending' });
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  );
});

module.exports = router;
