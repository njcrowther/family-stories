const express = require('express');
const router = express.Router();
const { getById } = require('../lib/ancestorIndex');
const { getCachedMoments, getMoments } = require('../lib/storyMoments');
const { streamStory } = require('../lib/anthropicClient');

router.post('/', async (req, res) => {
  const { ancestorId, momentId, storyType } = req.body;

  if (!ancestorId || !momentId || !storyType) {
    return res.status(400).json({ error: 'Missing ancestorId, momentId, or storyType' });
  }

  const ancestor = getById(ancestorId);
  if (!ancestor) {
    return res.status(404).json({ error: 'Ancestor not found' });
  }

  // Get moments (from cache or fresh call)
  let moments = getCachedMoments(ancestorId);
  if (!moments) {
    moments = await getMoments(ancestor);
  }

  const moment = moments.find(m => m.id === momentId);
  if (!moment) {
    return res.status(404).json({ error: 'Moment not found' });
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  await streamStory(
    ancestor,
    moment,
    storyType,
    (delta) => {
      res.write(`data: ${JSON.stringify({ delta })}\n\n`);
    },
    () => {
      res.write('data: [DONE]\n\n');
      res.end();
    },
    (err) => {
      console.error('[generate] Stream error:', err);
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  );
});

module.exports = router;
