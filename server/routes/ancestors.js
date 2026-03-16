const express = require('express');
const router = express.Router();
const { randomUUID } = require('crypto');
const db = require('../lib/db');
const { extractPidFromUrl, scrapeFamilySearchPerson } = require('../lib/fsScaper');

// GET /api/ancestors — get current ancestor for session
router.get('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  try {
    const ancestor = await db.getAncestor(sessionId);
    res.json({ ancestor });
  } catch (err) {
    console.error('[ancestors] GET error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ancestors — create or replace ancestor
// Body: { name, birthYear, deathYear, relationship, fsUrl }
router.post('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const { name, birthYear, deathYear, relationship, fsUrl } = req.body;

  let scraped = null;
  let fsPid = null;
  let scrapeError = null;

  if (fsUrl) {
    fsPid = extractPidFromUrl(fsUrl);
    if (fsPid) {
      console.log(`[ancestors] Scraping FamilySearch PID: ${fsPid}`);
      try {
        scraped = await scrapeFamilySearchPerson(fsPid);
        console.log(`[ancestors] Scraped: ${scraped.name}`);
      } catch (err) {
        scrapeError = err.message;
        console.warn('[ancestors] FS scrape failed:', err.message);
      }
    } else {
      scrapeError = 'Could not extract a Person ID from that URL. Try pasting the direct person page URL.';
      console.warn('[ancestors] Could not extract PID from URL:', fsUrl);
    }
  }

  try {
    const ancestor = await db.setAncestor(sessionId, {
      id: randomUUID(),
      name: name || scraped?.name || '',
      birthYear: birthYear || scraped?.birthYear || '',
      deathYear: deathYear || scraped?.deathYear || '',
      relationship: relationship || '',
      photoUrl: scraped?.photoUrl || null,
      fsPid: fsPid || null,
      createdAt: new Date().toISOString(),
    });

    res.json({
      ancestor,
      scraped: scraped ? { success: true } : null,
      scrapeError,
    });
  } catch (err) {
    console.error('[ancestors] POST error:', err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/ancestors — update existing ancestor
router.patch('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  try {
    const ancestor = await db.updateAncestor(sessionId, req.body);
    if (!ancestor) return res.status(404).json({ error: 'No ancestor found for this session' });
    res.json({ ancestor });
  } catch (err) {
    console.error('[ancestors] PATCH error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
