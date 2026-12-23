import crypto from 'node:crypto';
import { localStore } from '../config/supabase.js';

const COOKIE_NAME = 'rdv_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const isProd = process.env.NODE_ENV === 'production';

// Require SESSION_SECRET in production; generate ephemeral CSPRNG secret in dev with warning
let SESSION_SECRET = process.env.SESSION_SECRET || '';
if (!SESSION_SECRET) {
  if (isProd) {
    throw new Error('SESSION_SECRET environment variable must be set in production.');
  }
  SESSION_SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('⚠️ [Auth] SESSION_SECRET not set in server/.env. Using ephemeral dev secret (sessions reset on restart).');
}

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(plainPassword, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;

  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(plainPassword, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signPayload(payloadB64) {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
}

export function createSessionToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  const expectedSig = signPayload(encoded);

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encoded));
    if (!payload || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
  });
}

export function getPublicUser(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    businessName: user.business_name || '',
    phone: user.phone || '',
    role: user.role,
    createdAt: user.created_at,
  };
}

// Optional env-configured bootstrap admin (never hardcoded in source!)
export function seedEnvAdmin() {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (!adminEmail || !adminPassword) {
    return;
  }
  const existing = localStore.findUserByEmail(adminEmail);
  if (!existing) {
    localStore.addUser({
      full_name: process.env.ADMIN_NAME || 'RDV Workspace Admin',
      email: adminEmail,
      password_hash: hashPassword(adminPassword),
      business_name: 'Renuka Designers Villa',
      phone: '+91 8378965139',
      role: 'admin',
    });
    console.log(`🔐 [Auth] Env-configured admin account initialized for ${adminEmail}`);
  }
}

export function attachOptionalUser(req, _res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    req.user = null;
    return next();
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    req.user = null;
    return next();
  }
  const user = localStore.findUserById(payload.sub);
  req.user = user ? getPublicUser(user) : null;
  return next();
}

export function requireAuth(req, res, next) {
  attachOptionalUser(req, res, () => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to continue.',
      });
    }
    return next();
  });
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      });
    }
    return next();
  };
}
