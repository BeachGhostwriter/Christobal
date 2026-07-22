const crypto = require('crypto');
const { Pool } = require('pg');

const SESSION_COOKIE = 'christobal_session';
const SESSION_TTL = 60 * 60 * 8; // 8 hours

let pool;

function getConfig() {
  return {
    connectionString:
      process.env.Christobal_database_url ||
      process.env.CHRISTOBAL_DATABASE_URL ||
      process.env.POSTGRES_URL,
    secret: process.env.Christobal_secret || process.env.CHRISTOBAL_SECRET,
  };
}

function requireConfig() {
  const config = getConfig();
  if (!config.connectionString || !config.secret) {
    return null;
  }
  return config;
}

function getPool() {
  if (!pool) {
    const config = requireConfig();
    if (!config) {
      throw new Error('Christobal auth config is missing.');
    }
    pool = new Pool({ connectionString: config.connectionString, ssl: { rejectUnauthorized: false } });
  }
  return pool;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hashHex] = String(stored).split(':');
  if (!salt || !hashHex) return false;
  const hash = crypto.scryptSync(password, salt, 64);
  const stored_buf = Buffer.from(hashHex, 'hex');
  if (stored_buf.length !== hash.length) return false;
  return crypto.timingSafeEqual(stored_buf, hash);
}

function signSession(email) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL;
  const payload = `${email}.${exp}`;
  const config = requireConfig();
  if (!config) {
    throw new Error('Christobal auth config is missing.');
  }
  const secret = config.secret;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${Buffer.from(payload).toString('base64url')}.${sig}`;
}

function verifySession(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const config = requireConfig();
  if (!config) return null;
  const [payloadB64, sig] = parts;
  const payload = Buffer.from(payloadB64, 'base64url').toString();
  const secret = config.secret;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  const [email, exp] = payload.split('.');
  if (!exp || Date.now() / 1000 > Number(exp)) return null;
  return email;
}

function parseCookies(header) {
  const out = {};
  (header || '').split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  });
  return out;
}

module.exports = {
  requireConfig,
  getPool,
  hashPassword,
  verifyPassword,
  signSession,
  verifySession,
  parseCookies,
  SESSION_COOKIE,
  SESSION_TTL,
};
