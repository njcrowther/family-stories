const express = require('express');
const router = express.Router();
const { randomUUID } = require('crypto');
const store = require('../lib/store');
const { extractPidFromUrl, scrapeFamilySearchPerson } = require('../lib/fsScaper');

// GET /api/ancestors — get current ancestor for session
router.get('/', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const ancestor = store.getAncestor(sessionId);
  res.json({ ancestor });
});

// POST /api/ancestors — create or replace ancestor
// Body: { name, birthYear, deathYear, relationship, fsUrl }
// If fsUrl is provided, attempt to scrape FamilySearch data first.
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

  // Merge scraped data with manual fields (manual fields take precedence if provided)
  const ancestor = store.setAncestor(sessionId, {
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
});

// PATCH /api/ancestors — update existing ancestor
router.patch('/', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const fields = req.body;
  const ancestor = store.updateAncestor(sessionId, fields);

  if (!ancestor) return res.status(404).json({ error: 'No ancestor found for this session' });
  res.json({ ancestor });
});

module.exports = router;
