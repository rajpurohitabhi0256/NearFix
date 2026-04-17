/* ============================================================
   server.js
   NEAR FIX – Main Backend Entry Point
   Express + SQLite REST API
   ============================================================ */

// Load environment variables first
require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const path    = require('path');
const fs      = require('fs');

// ── Internal modules
const { initDB }              = require('./config/database');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// ── Route files
const authRoutes    = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes   = require('./routes/adminRoutes');

/* ============================================================
   App Setup
   ============================================================ */
const app  = express();
const PORT = process.env.PORT || 5000;

/* ── CORS ── */
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (Postman, server-to-server)
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error(`CORS blocked: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

/* ── Body parsers ── */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* ── Request logger ── */
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

/* ── Static file serving (uploaded files) ── */
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

/* ── Serve frontend static files (optional) ── */
// Uncomment below if you copy the frontend HTML/CSS/JS into a 'public' folder
// app.use(express.static(path.join(__dirname, 'public')));

/* ============================================================
   API Routes
   ============================================================ */
app.use('/api/auth',     authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/contact',  contactRoutes);
app.use('/api/admin',    adminRoutes);

/* ── Health Check ── */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status:  'OK',
    service: 'NEAR FIX API',
    version: '1.0.0',
    time:    new Date().toISOString(),
    env:     process.env.NODE_ENV || 'development'
  });
});

/* ── API root info ── */
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to NEAR FIX API',
    version: '1.0.0',
    endpoints: {
      auth:     '/api/auth',
      bookings: '/api/bookings',
      services: '/api/services',
      contact:  '/api/contact',
      admin:    '/api/admin',
      health:   '/api/health'
    }
  });
});

/* ── 404 & Global Error Handlers ── */
app.use(notFound);
app.use(errorHandler);

/* ============================================================
   Start Server
   ============================================================ */
const startServer = async () => {
  try {
    // Initialize database and tables
    await initDB();

    app.listen(PORT, () => {
      console.log('\n========================================');
      console.log(`  🚀  NEAR FIX API is running`);
      console.log(`  🌐  http://localhost:${PORT}/api`);
      console.log(`  📋  Health: http://localhost:${PORT}/api/health`);
      console.log(`  🗄️   DB: SQLite`);
      console.log(`  🔧  Mode: ${process.env.NODE_ENV || 'development'}`);
      console.log('========================================\n');
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();

module.exports = app; // export for testing
