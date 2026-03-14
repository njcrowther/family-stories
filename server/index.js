require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: 'http://localhost:5173',
  allowedHeaders: ['Content-Type', 'X-Session-ID'],
}));
app.use(express.json());

// Routes
app.use('/api/documents',  require('./routes/documents'));
app.use('/api/ancestors',  require('./routes/ancestors'));
app.use('/api/candidates', require('./routes/candidates'));
app.use('/api/stories',    require('./routes/stories'));
app.use('/api/images',     require('./routes/images'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`[server] Family Stories server running on port ${PORT}`);
});
