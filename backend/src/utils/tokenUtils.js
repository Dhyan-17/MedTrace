const jwt = require('jsonwebtoken');

const ACCESS_TTL = '15m';
const REFRESH_TTL = '7d';

// ── Student tokens ────────────────────────────────────────────────────────────

function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL });
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
}

// ── Admin tokens ─────────────────────────────────────────────────────────────
// Admin uses SEPARATE secrets so student tokens can NEVER be accepted on admin routes
// and vice-versa — this is enforced by the requireRole middleware.

function signAdminAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_ADMIN_ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}

function signAdminRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_ADMIN_REFRESH_SECRET, { expiresIn: REFRESH_TTL });
}

function verifyAdminAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ADMIN_ACCESS_SECRET);
}

function verifyAdminRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_ADMIN_REFRESH_SECRET);
}

// ── Cookie helpers ────────────────────────────────────────────────────────────

const REFRESH_COOKIE_NAME = 'refreshToken';
const ADMIN_REFRESH_COOKIE_NAME = 'adminRefreshToken';

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME);
}

function setAdminRefreshCookie(res, token) {
  res.cookie(ADMIN_REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAdminRefreshCookie(res) {
  res.clearCookie(ADMIN_REFRESH_COOKIE_NAME);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  signAdminAccessToken,
  signAdminRefreshToken,
  verifyAdminAccessToken,
  verifyAdminRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
  setAdminRefreshCookie,
  clearAdminRefreshCookie,
  REFRESH_COOKIE_NAME,
  ADMIN_REFRESH_COOKIE_NAME,
};
