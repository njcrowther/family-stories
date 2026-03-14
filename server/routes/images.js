const express = require('express');
const router = express.Router();
const store = require('../lib/store');
const { generateStoryImages } = require('../lib/imageGenerator');

// POST /api/images/generate — generate DALL-E 3 images for a story
// Body: { storyId, count? }
router.post('/generate', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const { storyId, count = 2 } = req.body;
  if (!storyId) return res.status(400).json({ error: 'Missing storyId' });

  const story = store.getStory(sessionId, storyId);
  if (!story) return res.status(404).json({ error: 'Story not found' });

  const ancestor = store.getAncestor(sessionId);

  try {
    const images = await generateStoryImages(story, ancestor, Math.min(count, 3));
    store.updateStory(sessionId, storyId, { images });
    res.json({ images });
  } catch (err) {
    console.error('[images] Generation error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
