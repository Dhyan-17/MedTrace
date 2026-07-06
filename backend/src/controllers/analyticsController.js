const PracticeCase = require('../models/PracticeCase');

/**
 * GET /api/analytics/streak
 * Computes currentStreak and longestStreak from dailyCheckins.
 */
async function getStreak(req, res, next) {
  try {
    const user = req.fullUser;
    const checkins = user.dailyCheckins
      .filter((c) => c.completed)
      .map((c) => new Date(c.date).toISOString().slice(0, 10))
      .sort();

    // Deduplicate dates
    const dates = [...new Set(checkins)].sort();

    let currentStreak = 0;
    let longestStreak = 0;
    let streak = 1;

    const today = new Date().toISOString().slice(0, 10);

    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const curr = new Date(dates[i]);
      const diff = (curr - prev) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        streak++;
      } else {
        longestStreak = Math.max(longestStreak, streak);
        streak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, streak);

    // currentStreak: how many days ending today or yesterday
    const lastDate = dates[dates.length - 1];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    if (lastDate === today || lastDate === yesterdayStr) {
      // Count backwards from last date
      currentStreak = 1;
      for (let i = dates.length - 2; i >= 0; i--) {
        const curr = new Date(dates[i + 1]);
        const prev = new Date(dates[i]);
        const diff = (curr - prev) / (1000 * 60 * 60 * 24);
        if (diff === 1) currentStreak++;
        else break;
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        currentStreak,
        longestStreak,
        calendar: user.dailyCheckins.map((c) => ({
          date: new Date(c.date).toISOString().slice(0, 10),
          completed: c.completed,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/analytics/accuracy
 * Derived from PracticeCase review outcomes.
 */
async function getAccuracy(req, res, next) {
  try {
    const user = req.fullUser;
    const reviewed = await PracticeCase.find({
      student: user._id,
      reviewStatus: 'reviewed',
    });

    // Group by category and compute a simple "reviewed/total" accuracy per category
    const byCategory = {};
    const all = await PracticeCase.find({ student: user._id });
    all.forEach((pc) => {
      if (!byCategory[pc.caseCategory]) byCategory[pc.caseCategory] = { total: 0, reviewed: 0 };
      byCategory[pc.caseCategory].total++;
    });
    reviewed.forEach((pc) => {
      if (byCategory[pc.caseCategory]) byCategory[pc.caseCategory].reviewed++;
    });

    const result = Object.entries(byCategory).map(([category, v]) => ({
      category,
      total: v.total,
      reviewed: v.reviewed,
      reviewRate: v.total > 0 ? Math.round((v.reviewed / v.total) * 100) : 0,
    }));

    return res.status(200).json({ success: true, data: { byCategory: result } });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/analytics/readiness-score
 * Formula: (practiceVolume * 0.4) + (reviewRate * 0.3) + (attendance * 0.3)
 * All sub-scores normalized to 0-100, result capped at 100.
 *
 * practiceVolume: min(totalPracticeCases / 20, 1) * 100  (20 cases = max)
 * reviewRate: reviewed / total * 100
 * attendance: attendedClasses / totalClasses * 100
 */
async function getReadinessScore(req, res, next) {
  try {
    const user = req.fullUser;
    const totalCases = await PracticeCase.countDocuments({ student: user._id });
    const reviewedCases = await PracticeCase.countDocuments({ student: user._id, reviewStatus: 'reviewed' });

    const practiceVolume = Math.min(totalCases / 20, 1) * 100;
    const reviewRate = totalCases > 0 ? (reviewedCases / totalCases) * 100 : 0;
    const { totalClasses, attendedClasses } = user.attendance;
    const attendance = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;

    const score = Math.round(practiceVolume * 0.4 + reviewRate * 0.3 + attendance * 0.3);

    return res.status(200).json({
      success: true,
      data: {
        score: Math.min(score, 100),
        breakdown: {
          practiceVolume: Math.round(practiceVolume),
          reviewRate: Math.round(reviewRate),
          attendance: Math.round(attendance),
        },
        formula: '(practiceVolume*0.4) + (reviewRate*0.3) + (attendance*0.3)',
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/analytics/progress-overview
 */
async function getProgressOverview(req, res, next) {
  try {
    const user = req.fullUser;
    return res.status(200).json({
      success: true,
      data: {
        unlockedSemesters: user.unlockedSemesters,
        currentSemester: user.currentSemester,
        totalSemesters: 9,
        unlockPercent: Math.round((user.unlockedSemesters.length / 9) * 100),
        accessMode: user.accessMode,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/analytics/report?range=weekly|monthly
 */
async function getReport(req, res, next) {
  try {
    const user = req.fullUser;
    const range = req.query.range || 'weekly';
    const days = range === 'monthly' ? 30 : 7;
    const from = new Date();
    from.setDate(from.getDate() - days);

    const totalCases = await PracticeCase.countDocuments({ student: user._id, createdAt: { $gte: from } });
    const checkins = user.dailyCheckins.filter((c) => new Date(c.date) >= from && c.completed);

    return res.status(200).json({
      success: true,
      data: {
        range,
        from,
        to: new Date(),
        summary: {
          practicesCasesCreated: totalCases,
          dailyCheckinsCompleted: checkins.length,
          attendancePercent:
            user.attendance.totalClasses > 0
              ? Math.round((user.attendance.attendedClasses / user.attendance.totalClasses) * 100)
              : 0,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/analytics/report/export
 * TODO: Implement PDF export using pdfkit once core APIs are stable.
 */
async function exportReport(req, res) {
  return res.status(501).json({
    success: false,
    message: 'PDF export is not yet implemented.',
    code: 'NOT_IMPLEMENTED',
  });
}

module.exports = { getStreak, getAccuracy, getReadinessScore, getProgressOverview, getReport, exportReport };
