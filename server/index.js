require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  process.env.CLIENT_ORIGIN, // set to your Vercel URL in Railway env vars
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (curl, Postman) and any allowed origin
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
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
