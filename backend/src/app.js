const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');

const { errorHandler } = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const adminAuthRoutes = require('./routes/adminAuth');
const adminStudentsRoutes = require('./routes/adminStudents');
const adminBooksRoutes = require('./routes/adminBooks');
const adminUnlockRoutes = require('./routes/adminUnlock');
const adminAnalyticsRoutes = require('./routes/adminAnalytics');
const studentScopedRouter = require('./routes/studentScoped');
const validateDegree = require('./middleware/validateDegree');

const app = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.use(helmet());

// ── CORS — allow both frontend origins ───────────────────────────────────────
const allowedOrigins = [
  process.env.STUDENT_FRONTEND_URL || 'http://localhost:5173',
  process.env.ADMIN_FRONTEND_URL || 'http://localhost:5174',
];

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (e.g. curl, Postman) in development
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true, // Required for httpOnly cookies
  })
);

// ── Request logging (Morgan) — never log sensitive fields ────────────────────
// Use 'dev' format in dev, 'combined' in production
if (process.env.NODE_ENV !== 'test') {
  app.use(
    morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
      skip: (req) => req.path === '/health',
    })
  );
}

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Static uploads ────────────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));

// ── Admin API routes ──────────────────────────────────────────────────────────
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/books', adminBooksRoutes);
app.use('/api/admin/unlock', adminUnlockRoutes);
app.use('/api/admin/analytics', adminAnalyticsRoutes); // global combined analytics
app.use('/api/admin/:degree/students', validateDegree, adminStudentsRoutes); // degree-tabbed students list
app.use('/api/admin/:degree/analytics', validateDegree, adminAnalyticsRoutes); // degree-scoped analytics

// ── Student API routes ────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/:degree', validateDegree, studentScopedRouter);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', code: 'NOT_FOUND' });
});

// ── Centralized error handler ─────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
