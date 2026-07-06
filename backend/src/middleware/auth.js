const { verifyAccessToken, verifyAdminAccessToken } = require('../utils/tokenUtils');
const SystemSettings = require('../models/SystemSettings');

// ── requireAuth ───────────────────────────────────────────────────────────────
// Verifies the Bearer access token for STUDENT routes.
// Attaches req.user = { sub, role, ... } on success.
const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided', code: 'NO_TOKEN' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired', code: 'INVALID_TOKEN' });
  }
};

// ── requireAdminAuth ──────────────────────────────────────────────────────────
// Verifies the Bearer access token for ADMIN routes.
// Uses the separate admin secret — student tokens are REJECTED here.
const requireAdminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided', code: 'NO_TOKEN' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyAdminAccessToken(token);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required', code: 'FORBIDDEN' });
    }
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired', code: 'INVALID_TOKEN' });
  }
};

// ── requireRole ───────────────────────────────────────────────────────────────
// Enforces role on student-auth'd routes. Student tokens on admin routes and vice versa
// are rejected at the auth middleware level above — this is an extra guard.
const requireRole = (...roles) => (req, res, next) => {
  const userRole = req.user?.role || req.admin?.role;
  if (!roles.includes(userRole)) {
    return res.status(403).json({ success: false, message: 'Access forbidden for this role', code: 'FORBIDDEN' });
  }
  next();
};

// ── requireSemesterAccess ─────────────────────────────────────────────────────
// Checks that req.user.unlockedSemesters includes the given semester.
// Semesters 1-6 are ALWAYS open (skip check entirely for this range).
const requireSemesterAccess = (semester) => async (req, res, next) => {
  // Semesters 1-6 are always open regardless of unlock state
  if (semester <= 6) return next();

  const user = req.fullUser; // set by populateUser middleware below
  if (!user) {
    return res.status(401).json({ success: false, message: 'User not found', code: 'USER_NOT_FOUND' });
  }

  if (user.unlockedSemesters.includes(semester)) {
    return next();
  }

  // Compute unlock ETA to include in the 403 response for helpful frontend messaging
  let unlockEta = null;
  try {
    const settings = await SystemSettings.findById('global');
    const { computeNextAutoUnlockEta } = require('../utils/unlockUtils');
    if (user.accessMode === 'auto') {
      unlockEta = computeNextAutoUnlockEta(
        user.lastUnlockDate,
        user.currentSemester,
        settings?.unlockIntervalMonths ?? parseInt(process.env.UNLOCK_INTERVAL_MONTHS, 10)
      );
    }
  } catch { /* non-fatal — include null ETA */ }

  return res.status(403).json({
    success: false,
    message: `Semester ${semester} is locked`,
    code: 'SEMESTER_LOCKED',
    unlockEta,
  });
};

// ── requireRealCaseLogAccess ─────────────────────────────────────────────────
// Ensures the student has access to the Real Case Log (Sem 8 & 9)
const requireRealCaseLogAccess = (req, res, next) => {
  const user = req.fullUser;
  if (!user) {
    return res.status(401).json({ success: false, message: 'User not found', code: 'USER_NOT_FOUND' });
  }

  if (user.caseLogAccessMode !== 'real') {
    return res.status(403).json({
      success: false,
      message: `Real Case Log requires Semester 8 or 9. Your current semester is ${user.currentSemester}.`,
      code: 'CASE_LOG_NOT_ELIGIBLE',
      suggestion: 'Redirect to /case-log/practice',
    });
  }
  next();
};

// ── requireCurrentSemester ────────────────────────────────────────────────────
// Ensures the student's currentSemester matches exactly — used for the real case log (Sem 9).
const requireCurrentSemester = (targetSemester) => (req, res, next) => {
  const user = req.fullUser;
  if (!user) {
    return res.status(401).json({ success: false, message: 'User not found', code: 'USER_NOT_FOUND' });
  }

  if (user.currentSemester !== targetSemester) {
    return res.status(403).json({
      success: false,
      message: `Real Case Log requires Semester ${targetSemester}. Your current semester is ${user.currentSemester}.`,
      code: 'CASE_LOG_NOT_ELIGIBLE',
      suggestion: 'Redirect to /case-log/practice',
    });
  }
  next();
};

// ── populateUser ──────────────────────────────────────────────────────────────
// Loads the full user document from DB and attaches as req.fullUser.
// Must run AFTER requireAuth on any route that uses requireSemesterAccess or requireCurrentSemester.
const populateUser = async (req, res, next) => {
  try {
    const getStudentModel = require('../utils/getStudentModel');
    const degree = req.params.degree || req.user?.degree;
    
    if (!degree) {
      return res.status(400).json({ success: false, message: 'Degree context missing', code: 'DEGREE_MISSING' });
    }

    // URL tampering prevention: ensure user's token degree matches route degree param
    if (req.params.degree && req.user?.degree && req.user.degree !== req.params.degree) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden: degree mismatch',
        code: 'DEGREE_MISMATCH',
      });
    }

    const StudentModel = getStudentModel(degree);
    const user = await StudentModel.findById(req.user.sub);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found', code: 'USER_NOT_FOUND' });
    }
    req.fullUser = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  requireAuth,
  requireAdminAuth,
  requireRole,
  requireSemesterAccess,
  requireCurrentSemester,
  requireRealCaseLogAccess,
  populateUser,
};
