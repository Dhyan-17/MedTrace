const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const {
  signAdminAccessToken,
  signAdminRefreshToken,
  verifyAdminRefreshToken,
  setAdminRefreshCookie,
  clearAdminRefreshCookie,
} = require('../utils/tokenUtils');

function issueAdminTokens(res, admin) {
  const payload = { sub: admin._id.toString(), role: 'admin' };
  const accessToken = signAdminAccessToken(payload);
  const refreshToken = signAdminRefreshToken(payload);
  setAdminRefreshCookie(res, refreshToken);
  return accessToken;
}

/**
 * POST /api/admin/auth/login
 * Completely separate from student login — checks Admin collection, issues admin tokens.
 */
async function adminLogin(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required', code: 'VALIDATION_ERROR' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
    }

    const match = await bcrypt.compare(password, admin.passwordHash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
    }

    const accessToken = issueAdminTokens(res, admin);
    const adminObj = admin.toObject();
    delete adminObj.passwordHash;

    return res.status(200).json({
      success: true,
      data: { accessToken, admin: adminObj },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/auth/refresh
 */
async function adminRefresh(req, res, next) {
  try {
    const token = req.cookies?.adminRefreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token', code: 'NO_TOKEN' });
    }

    let decoded;
    try {
      decoded = verifyAdminRefreshToken(token);
    } catch {
      return res.status(401).json({ success: false, message: 'Refresh token invalid or expired', code: 'INVALID_TOKEN' });
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Admin not found', code: 'USER_NOT_FOUND' });
    }

    const accessToken = issueAdminTokens(res, admin);
    const adminObj = admin.toObject();
    delete adminObj.passwordHash;

    return res.status(200).json({
      success: true,
      data: { accessToken, admin: adminObj },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/auth/logout
 */
async function adminLogout(req, res) {
  clearAdminRefreshCookie(res);
  return res.status(200).json({ success: true, data: { message: 'Admin logged out' } });
}

module.exports = { adminLogin, adminRefresh, adminLogout };
