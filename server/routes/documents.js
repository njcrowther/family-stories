const express = require('express');
const multer = require('multer');
const router = express.Router();
const { randomUUID } = require('crypto');
const store = require('../lib/store');
const { parseDocument, isSupportedType } = require('../lib/documentParser');
const { extractStoryCandidates } = require('../lib/anthropicClient');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
});

// GET /api/documents — list documents for session
router.get('/', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return res.status(400).json({ error: 'Missing X-Session-ID header' });

  const docs = store.getDocuments(sessionId).map(d => ({
    id: d.id,
    fileName: d.fileName,
    fileType: d.fileType,
    parseStatus: d.parseStatus,
    error: d.error || null,
  }));

  res.json({ documents: docs });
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

  const docId = randomUUID();
  const doc = store.addDocument(sessionId, {
    id: docId,
    fileName: file.originalname,
    fileType: file.originalname.split('.').pop().toLowerCase(),
    parseStatus: 'processing',
    rawText: null,
    error: null,
  });

  // Respond immediately with the doc record so the client can show progress
  res.status(202).json({ document: { id: doc.id, fileName: doc.fileName, parseStatus: doc.parseStatus } });

  // Process asynchronously
  try {
    console.log(`[documents] Parsing ${file.originalname}…`);
    const rawText = await parseDocument(file.buffer, file.originalname);
    store.updateDocument(sessionId, docId, { parseStatus: 'extracting', rawText });

    console.log(`[documents] Extracting candidates from ${file.originalname}…`);
    const ancestor = store.getAncestor(sessionId);
    const rawCandidates = await extractStoryCandidates(rawText, ancestor);

    const candidates = rawCandidates.map(c => ({
      id: randomUUID(),
      documentId: docId,
      title: c.title,
      summary: c.summary,
      rawExcerpt: c.rawExcerpt,
      storyType: c.storyType || 'event',
      status: 'pending',
      createdAt: new Date().toISOString(),
    }));

    store.addCandidates(sessionId, candidates);
    store.updateDocument(sessionId, docId, { parseStatus: 'complete' });
    console.log(`[documents] Extracted ${candidates.length} candidates from ${file.originalname}`);
  } catch (err) {
    console.error('[documents] Processing error:', err);
    store.updateDocument(sessionId, docId, { parseStatus: 'failed', error: err.message });
  }
});

module.exports = router;
