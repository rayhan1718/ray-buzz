/**
 * Stateless admin sessions.
 *
 * The token is `payload.signature` where payload = base64url JSON and signature
 * = HMAC-SHA256 with ADMIN_TOKEN_SECRET. No user table and no plaintext password
 * ever leaves the server.
 */

import crypto from 'node:crypto';
import { config } from '../config.js';

const b64url = (value) => Buffer.from(value).toString('base64url');

export function adminIsConfigured() {
  return Boolean(
    config.admin.password &&
      config.admin.password !== 'change-this-password' &&
      config.admin.tokenSecret &&
      config.admin.tokenSecret !== 'change-this-to-a-long-random-secret',
  );
}

function sign(payload) {
  return crypto
    .createHmac('sha256', config.admin.tokenSecret)
    .update(payload)
    .digest('base64url');
}

/** Constant-time password comparison. */
export function checkPassword(candidate) {
  if (!adminIsConfigured() || typeof candidate !== 'string') return false;
  const a = Buffer.from(String(candidate ?? ''));
  const b = Buffer.from(config.admin.password);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function issueToken() {
  const payload = b64url(
    JSON.stringify({ role: 'admin', iat: Date.now(), exp: Date.now() + config.admin.tokenTtlMs }),
  );
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (!adminIsConfigured() || typeof token !== 'string') return null;
  const parts = token.split('.');
  const [payload, signature] = parts;
  if (parts.length !== 2 || !payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.role !== 'admin' || !data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

/** Express middleware guarding every mutating admin route. */
export function requireAdmin(req, res, next) {
  const header = req.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.get('x-admin-token');
  const session = verifyToken(token);
  if (!session) {
    return res.status(401).json({
      error: 'Admin authorisation required.',
      code: 'ADMIN_UNAUTHORISED',
    });
  }
  req.admin = session;
  return next();
}