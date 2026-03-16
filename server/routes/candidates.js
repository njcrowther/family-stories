const express = require('express');
const router = express.Router();
const db = require('../lib/db');

// GET /api/candidates?documentId=... — list candidates for session
router.get('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  try {
    const { documentId } = req.query;
    const candidates = await db.getCandidates(sessionId, documentId ? { documentId } : {});
    res.json({ candidates });
  } catch (err) {
    console.error('[candidates] GET error:', err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/candidates/:id — update a candidate's status
// Body: { status: 'pending' | 'dismissed' | 'generating' | 'generated' }
router.patch('/:id', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const { id } = req.params;
  const { status } = req.body;

  const allowed = ['pending', 'dismissed', 'generating', 'generated'];
  if (status && !allowed.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${allowed.join(', ')}` });
  }

  try {
    const candidate = await db.updateCandidate(sessionId, id, req.body);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    res.json({ candidate });
  } catch (err) {
    console.error('[candidates] PATCH error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
