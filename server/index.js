require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const path = require('path');
const { buildIndex } = require('./lib/ancestorIndex');

const app = express();
const PORT = process.env.PORT || 3001;
const MEMORIES_DIR = path.join(__dirname, '..', 'data', 'memories');

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/status', require('./routes/status'));
app.use('/api/search', require('./routes/search'));
app.use('/api/moments', require('./routes/moments'));
app.use('/api/generate', require('./routes/generate'));

app.listen(PORT, () => {
  console.log(`[server] Family Stories server running on port ${PORT}`);
  // Build index asynchronously — routes handle not-yet-indexed state
  buildIndex(MEMORIES_DIR).catch(err => {
    console.error('[server] Index build failed:', err);
  });
});
