const bcrypt = require('bcryptjs');
const { z } = require('zod');
const getStudentModel = require('../utils/getStudentModel');
const EmailRegistry = require('../models/EmailRegistry');
const { VALID_DEGREES, DEGREE_LABELS } = require('../../shared/constants/degrees');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} = require('../utils/tokenUtils');
const { initializeSemesterProgress } = require('../utils/unlockHelpers');
const { validateEnrollmentYear } = require('../utils/academicValidation');

// ── Zod schemas ───────────────────────────────────────────────────────────────

const signupSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').trim(),
    email: z.string().email('Invalid email format').toLowerCase(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    course: z.enum(['MBBS', 'BAMS', 'BHMS'], {
      errorMap: () => ({ message: 'Please select a valid course (MBBS, BAMS, or BHMS)' }),
    }),
    enrollmentYear: z
      .number({ coerce: true })
      .int()
      .min(new Date().getFullYear() - 10)
      .max(new Date().getFullYear()),
    enrollmentSemester: z
      .number({ coerce: true })
      .int()
      .refine((v) => [7, 8, 9].includes(v), {
        message: 'Enrollment semester must be 7, 8, or 9',
      }),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z
  .object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(1),
  })
  .strict();

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildUserResponse(user) {
  const obj = user.toObject({ virtuals: true });
  delete obj.passwordHash;
  return obj;
}

function issueTokens(res, user) {
  const payload = { sub: user._id.toString(), role: 'student', degree: user.degree };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  setRefreshCookie(res, refreshToken);
  return accessToken;
}

// ── Controllers ───────────────────────────────────────────────────────────────

/**
 * POST /api/:degree/students/signup
 */
async function signup(req, res, next) {
  try {
    const degree = req.params.degree; // from validated degree path param
    const body = signupSchema.safeParse(req.body);
    if (!body.success) {
      const code =
        body.error.errors[0]?.path?.includes('enrollmentSemester')
          ? 'INVALID_SEMESTER_CHOICE'
          : 'VALIDATION_ERROR';
      return res.status(400).json({
        success: false,
        message: body.error.errors.map((e) => e.message).join('; '),
        code,
      });
    }

    const { name, email, password, course, enrollmentYear, enrollmentSemester } = body.data;

    // Enforce that course in body aligns with degree path param
    if (course.toLowerCase() !== degree) {
      return res.status(400).json({
        success: false,
        message: `Course in body (${course}) does not match degree in route path (${degree.toUpperCase()})`,
        code: 'DEGREE_MISMATCH',
      });
    }

    // Validate enrollment year consistency with course duration/repeats
    const validationResult = validateEnrollmentYear(enrollmentYear, enrollmentSemester);
    if (!validationResult.isValid) {
      return res.status(400).json({
        success: false,
        message: validationResult.message,
        code: 'INVALID_ENROLLMENT_YEAR',
      });
    }

    if (req.body.password !== req.body.confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
        code: 'PASSWORD_MISMATCH',
      });
    }

    // Check global EmailRegistry uniqueness across all degree collections
    const existingRegistry = await EmailRegistry.findOne({ email });
    if (existingRegistry) {
      return res.status(409).json({
        success: false,
        message: `Email already registered under ${DEGREE_LABELS[existingRegistry.degree]}`,
        code: 'EMAIL_EXISTS',
      });
    }

    // Hash password (cost factor 12)
    const passwordHash = await bcrypt.hash(password, 12);

    // Create registry record
    await EmailRegistry.create({ email, degree });

    // Create degree-scoped student document
    const StudentModel = getStudentModel(degree);
    const user = await StudentModel.create({
      fullName: name,
      email,
      passwordHash,
      enrollmentYear,
      degree,
      enrolledSemester: enrollmentSemester,
      currentSemester: enrollmentSemester,
      semesterProgress: initializeSemesterProgress(enrollmentSemester),
      caseLogAccessMode: enrollmentSemester === 7 ? 'practice' : 'real',
    });

    const accessToken = issueTokens(res, user);

    return res.status(201).json({
      success: true,
      data: {
        accessToken,
        user: buildUserResponse(user),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/:degree/students/login
 */
async function login(req, res, next) {
  try {
    const degree = req.params.degree;
    const body = loginSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: 'Invalid input', code: 'VALIDATION_ERROR' });
    }

    const { email, password } = body.data;

    // Retrieve from correct degree collection
    const StudentModel = getStudentModel(degree);
    const user = await StudentModel.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const accessToken = issueTokens(res, user);

    return res.status(200).json({
      success: true,
      data: {
        accessToken,
        user: buildUserResponse(user),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/refresh
 */
async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token', code: 'NO_TOKEN' });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      return res.status(401).json({ success: false, message: 'Refresh token invalid or expired', code: 'INVALID_TOKEN' });
    }

    let user = null;
    let degree = decoded.degree;
    if (degree) {
      const StudentModel = getStudentModel(degree);
      user = await StudentModel.findById(decoded.sub);
    } else {
      // Fallback search
      for (const deg of VALID_DEGREES) {
        try {
          const StudentModel = getStudentModel(deg);
          user = await StudentModel.findById(decoded.sub);
          if (user) {
            degree = deg;
            break;
          }
        } catch { /* ignore */ }
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found', code: 'USER_NOT_FOUND' });
    }

    const accessToken = issueTokens(res, user);

    return res.status(200).json({
      success: true,
      data: { accessToken, user: buildUserResponse(user) },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res) {
  clearRefreshCookie(res);
  return res.status(200).json({ success: true, data: { message: 'Logged out successfully' } });
}

/**
 * GET /api/auth/lookup-email?email=
 */
async function lookupEmail(req, res, next) {
  try {
    const email = req.query.email?.toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email query parameter is required', code: 'VALIDATION_ERROR' });
    }
    const existing = await EmailRegistry.findOne({ email });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Email not registered', code: 'NOT_FOUND' });
    }
    return res.status(200).json({ success: true, data: { degree: existing.degree } });
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login, refresh, logout, lookupEmail };
