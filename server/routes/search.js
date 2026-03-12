const express = require('express');
const router = express.Router();
const { search, getStatus } = require('../lib/ancestorIndex');

router.get('/', (req, res) => {
  const status = getStatus();
  if (!status.indexed) {
    return res.json({ indexing: true, results: [] });
  }

  const q = (req.query.q || '').trim();
  if (!q) {
    return res.json({ results: [] });
  }

  const results = search(q).map(a => ({
    id: a.id,
    name: a.name,
    birthYear: a.birthYear,
    deathYear: a.deathYear,
    summary: a.summary,
    pdfSource: a.pdfSource
  }));

  res.json({ results });
});

module.exports = router;
