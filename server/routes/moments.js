const express = require('express');
const router = express.Router();
const { getById } = require('../lib/ancestorIndex');
const { getMoments } = require('../lib/storyMoments');

router.get('/:ancestorId', async (req, res) => {
  const { ancestorId } = req.params;
  const ancestor = getById(ancestorId);

  if (!ancestor) {
    return res.status(404).json({ error: 'Ancestor not found' });
  }

  try {
    const moments = await getMoments(ancestor);
    res.json({ ancestorId, moments });
  } catch (err) {
    console.error('[moments] Error extracting moments:', err);
    res.status(500).json({ error: 'Failed to extract story moments' });
  }
});

module.exports = router;
