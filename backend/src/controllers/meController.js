const CaseLog = require('../models/CaseLog');
const BookAccessLog = require('../models/BookAccessLog');
const SystemSettings = require('../models/SystemSettings');
const { getGreeting } = require('../utils/greeting');
const { computeNextAutoUnlockEta, computeExamUnlockEta } = require('../utils/unlockUtils');
const { DEGREE_LABELS } = require('../../shared/constants/degrees');

/**
 * GET /api/me
 */
async function getMe(req, res, next) {
  try {
    const user = req.fullUser;
    const obj = user.toObject({ virtuals: true });
    delete obj.passwordHash;

    return res.status(200).json({
      success: true,
      data: {
        user: obj,
        displayName: user.displayName,
        currentSemester: user.currentSemester,
        unlockedSemesters: user.unlockedSemesters,
        accessMode: user.accessMode,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/me/dashboard
 * Query: ?tz= (UTC offset in minutes for accurate greeting)
 */
async function getDashboard(req, res, next) {
  try {
    const user = req.fullUser;
    const tzOffset = req.query.tz ? parseInt(req.query.tz, 10) : undefined;
    const greeting = getGreeting(tzOffset);

    const firstName = user.name.split(' ')[0];
    const degreeLabel = DEGREE_LABELS[user.degree] || 'MBBS';
    const semesterLabel = `${degreeLabel} Semester ${user.currentSemester}`;

    // Attendance
    const { totalClasses, attendedClasses } = user.attendance;
    const attendancePercent =
      totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;

    // Pending exams (only meaningful for exam-gated)
    let pendingExamsCount = 0;
    if (user.enrolledSemester === 9) {
      const pendingSemesters = [];
      for (let s = user.currentSemester + 1; s <= 9; s++) {
        if (!user.unlockedSemesters.includes(s)) pendingSemesters.push(s);
      }
      pendingExamsCount = pendingSemesters.length;
    }

    // Next unlock ETA
    const settings = await SystemSettings.findById('global');
    const unlockIntervalMonths =
      settings?.unlockIntervalMonths ?? parseInt(process.env.UNLOCK_INTERVAL_MONTHS, 10);
    const defaultCooldownDays =
      settings?.defaultCooldownDays ?? parseInt(process.env.DEFAULT_COOLDOWN_DAYS, 10);

    let nextUnlockEta = { date: null, daysRemaining: null };
    if (user.accessMode === 'auto') {
      nextUnlockEta = computeNextAutoUnlockEta(
        user.lastUnlockDate,
        user.currentSemester,
        unlockIntervalMonths
      );
    } else if (user.enrolledSemester === 9) {
      // Find the earliest pending passed exam from embedded attempts
      const pendingAttempts = user.examAttempts.filter(
        (a) => a.passed === true && !user.unlockedSemesters.includes(a.semester)
      );
      // Sort by attemptDate ascending
      pendingAttempts.sort((a, b) => new Date(a.attemptDate) - new Date(b.attemptDate));

      const attempt = pendingAttempts[0];
      if (attempt) {
        const cooldown = user.cooldownOverrideDays ?? 30; // default 30 days
        nextUnlockEta = computeExamUnlockEta(attempt.attemptDate, cooldown);
      }
    }

    // Recent activity
    const lastCase = await CaseLog.findOne({ student: user._id })
      .sort({ createdAt: -1 })
      .select('title status createdAt caseNumber');

    const lastBookLog = await BookAccessLog.findOne({ student: user._id })
      .sort({ accessedAt: -1 })
      .populate('book', 'title semester fieldTag');

    return res.status(200).json({
      success: true,
      data: {
        greeting,
        firstName,
        semesterLabel,
        stats: {
          attendancePercent,
          pendingExamsCount,
          booksInProgress: 0, // TODO: derive from BookAccessLog when "in progress" state is tracked
          nextUnlockEta,
        },
        accessMode: user.accessMode,
        recentActivity: {
          lastCaseLogEntry: lastCase || null,
          lastBookOpened: lastBookLog ? { book: lastBookLog.book, accessedAt: lastBookLog.accessedAt } : null,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, getDashboard };
