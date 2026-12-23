import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import apiRoutes from './routes/api.js';
import {
  corsOptions,
  securityHeaders,
  globalLimiter,
  verifySameOriginHeader,
  safeErrorHandler,
} from './middleware/security.js';
import { seedEnvAdmin } from './services/authService.js';

const app = express();
const PORT = Number(process.env.PORT) || 5001;

// Hardening: hide Express fingerprint & trust first proxy in production
app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Security headers (CSP, HSTS in prod, X-Frame-Options: DENY, X-Content-Type-Options)
app.use(securityHeaders);

// Strict CORS allowlist (no wildcard '*')
app.use(cors(corsOptions));

// Cookies & bounded body parsers (DoS protection; banner upload uses its own 3mb admin-only parser)
const defaultJsonParser = express.json({ limit: '100kb' });
app.use(cookieParser());
app.use((req, res, next) => {
  if (req.path === '/api/admin/upload-banner') return next();
  return defaultJsonParser(req, res, next);
});
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Global rate limit & origin check for state-changing requests
app.use('/api', globalLimiter);
app.use('/api', verifySameOriginHeader);

// Compact safe request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Initialize optional env-configured admin account (never hardcoded)
seedEnvAdmin();

// API Routes
app.use('/api', apiRoutes);

// Root info endpoint (minimal public surface)
app.get('/', (_req, res) => {
  res.json({
    service: 'RDV - Renuka Designers Villa API',
    status: 'operational',
    docs: '/api/health',
  });
});

// Safe 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found.' });
});

// Global safe error handler
app.use(safeErrorHandler);

app.listen(PORT, () => {
  console.log(`🚀 RDV Secured SaaS API running on http://localhost:${PORT}`);
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.log('ℹ️  Admin CMS tip: set ADMIN_EMAIL & ADMIN_PASSWORD in server/.env to enable /#/admin sign-in.');
  }
});
