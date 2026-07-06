const SystemSettings = require('../models/SystemSettings');
const getStudentModel = require('../utils/getStudentModel');
const { VALID_DEGREES } = require('../../shared/constants/degrees');
const { computeExamUnlockEta } = require('../utils/unlockUtils');

/**
 * GET /api/admin/unlock/settings
 */
async function getSettings(req, res, next) {
  try {
    const settings = await SystemSettings.findById('global') ||
      await SystemSettings.create({ _id: 'global' });
    return res.status(200).json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/admin/unlock/settings
 * IMPORTANT: changing settings does NOT retroactively alter cooldowns already in
 * progress — those use the appliedCooldownDays snapshotted at pass-time.
 */
async function updateSettings(req, res, next) {
  try {
    const { defaultCooldownDays, unlockIntervalMonths } = req.body;
    const updates = {};
    if (defaultCooldownDays !== undefined) {
      if (typeof defaultCooldownDays !== 'number' || defaultCooldownDays < 0) {
        return res.status(400).json({ success: false, message: 'defaultCooldownDays must be a non-negative number', code: 'VALIDATION_ERROR' });
      }
      updates.defaultCooldownDays = defaultCooldownDays;
    }
    if (unlockIntervalMonths !== undefined) {
      if (typeof unlockIntervalMonths !== 'number' || unlockIntervalMonths < 1) {
        return res.status(400).json({ success: false, message: 'unlockIntervalMonths must be >= 1', code: 'VALIDATION_ERROR' });
      }
      updates.unlockIntervalMonths = unlockIntervalMonths;
    }

    const settings = await SystemSettings.findByIdAndUpdate(
      'global',
      { $set: updates },
      { new: true, upsert: true }
    );

    return res.status(200).json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/unlock/cooldown-queue
 * Lists all exam-gated students with passed exams still in cooldown.
 * Sorted by unlockDate ascending (soonest first).
 */
async function getCooldownQueue(req, res, next) {
  try {
    const settings = await SystemSettings.findById('global');
    const defaultCooldown = settings?.defaultCooldownDays ?? parseInt(process.env.DEFAULT_COOLDOWN_DAYS, 10) ?? 30;

    const queue = [];
    const now = new Date();

    for (const degree of VALID_DEGREES) {
      const StudentModel = getStudentModel(degree);
      // Find students of this degree with passed attempts
      const students = await StudentModel.find({ 'examAttempts.passed': true });

      for (const student of students) {
        // Find passed attempts targeting semesters not yet unlocked
        const pendingAttempts = student.examAttempts.filter(
          (a) => a.passed === true && !student.unlockedSemesters.includes(a.semester)
        );

        for (const attempt of pendingAttempts) {
          const cooldown = student.cooldownOverrideDays ?? defaultCooldown;
          const passedAt = new Date(attempt.attemptDate);
          
          const unlockDate = new Date(passedAt);
          unlockDate.setDate(unlockDate.getDate() + cooldown);
          const daysRemaining = Math.max(0, Math.ceil((unlockDate - now) / (1000 * 60 * 60 * 24)));

          if (daysRemaining > 0) {
            queue.push({
              studentId: student._id,
              studentName: student.name,
              degree: student.degree,
              medId: student.medId,
              targetSemester: attempt.semester,
              examPassedOn: attempt.attemptDate,
              cooldownDays: cooldown,
              unlockDate,
              daysRemaining,
            });
          }
        }
      }
    }

    // Sort queue by unlockDate ascending (soonest first)
    queue.sort((a, b) => new Date(a.unlockDate) - new Date(b.unlockDate));

    return res.status(200).json({ success: true, data: { queue } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getSettings, updateSettings, getCooldownQueue };
