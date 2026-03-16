const express = require('express');
const multer = require('multer');
const router = express.Router();
const { randomUUID } = require('crypto');
const db = require('../lib/db');
const { parseDocument, isSupportedType } = require('../lib/documentParser');
const { extractStoryCandidates } = require('../lib/anthropicClient');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
});

// GET /api/documents — list documents for session
router.get('/', async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  try {
    const docs = await db.getDocuments(sessionId);
    res.json({ documents: docs.map(d => ({
      id: d.id,
      fileName: d.fileName,
      fileType: d.fileType,
      parseStatus: d.parseStatus,
      error: d.error || null,
    })) });
  } catch (err) {
    console.error('[documents] GET error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/documents — upload, parse, extract candidates
router.post('/', upload.single('document'), async (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const file = req.file;
  if (!file) return res.status(400).json({ error: 'No file uploaded' });

  if (!isSupportedType(file.originalname)) {
    return res.status(400).json({ error: 'Unsupported file type. Upload a .pdf, .txt, or .docx file.' });
  }

  let doc;
  try {
    doc = await db.addDocument(sessionId, {
      id: randomUUID(),
      fileName: file.originalname,
      fileType: file.originalname.split('.').pop().toLowerCase(),
      parseStatus: 'processing',
      rawText: null,
      error: null,
    });
  } catch (err) {
    console.error('[documents] Failed to create document record:', err);
    return res.status(500).json({ error: 'Failed to create document record' });
  }

  // Respond immediately so the client can show progress
  res.status(202).json({ document: { id: doc.id, fileName: doc.fileName, parseStatus: doc.parseStatus } });

  // Process asynchronously
  try {
    console.log(`[documents] Parsing ${file.originalname}…`);
    const rawText = await parseDocument(file.buffer, file.originalname);
    await db.updateDocument(sessionId, doc.id, { parseStatus: 'extracting', rawText });

    console.log(`[documents] Extracting candidates from ${file.originalname}…`);
    const ancestor = await db.getAncestor(sessionId);
    const rawCandidates = await extractStoryCandidates(rawText, ancestor);

    const candidates = rawCandidates.map(c => ({
      id: randomUUID(),
      documentId: doc.id,
      title: c.title,
      summary: c.summary,
      rawExcerpt: c.rawExcerpt,
      storyType: c.storyType || 'event',
      status: 'pending',
      createdAt: new Date().toISOString(),
    }));

    await db.addCandidates(sessionId, candidates);
    await db.updateDocument(sessionId, doc.id, { parseStatus: 'complete' });
    console.log(`[documents] Extracted ${candidates.length} candidates from ${file.originalname}`);
  } catch (err) {
    console.error('[documents] Processing error:', err);
    await db.updateDocument(sessionId, doc.id, { parseStatus: 'failed', error: err.message });
  }
});

module.exports = router;
