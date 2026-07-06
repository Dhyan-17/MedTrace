const cron = require('node-cron');
  const getStudentModel = require('../utils/getStudentModel');
  const { VALID_DEGREES } = require('../../shared/constants/degrees');
  const SystemSettings = require('../models/SystemSettings');
  const { promoteToSemester, getLatestPassedAttempt, logUnlockEvent, recomputeCaseLogAccessMode } = require('../utils/unlockHelpers');

  async function runSemesterUnlockCron() {
    console.log('[Cron] Running semester unlock cron for all degrees...');
    try {
      const settings = await SystemSettings.findById('global');
      const unlockIntervalMonths = settings?.unlockIntervalMonths ?? parseInt(process.env.UNLOCK_INTERVAL_MONTHS, 10) ?? 6;

      for (const degree of VALID_DEGREES) {
        const model = getStudentModel(degree);
        // Find active students currently in semesters 7 or 8
        const activeStudents = await model.find({ currentSemester: { $in: [7, 8] } });

        for (const student of activeStudents) {
          const now = new Date();

          if (student.currentSemester === 7) {
            // Auto path Sem 7 -> 8
            const activationDate = student.semesterProgress?.sem7?.unlockedAt || student.createdAt;
            const diffMs = now - activationDate;
            const diffMonths = diffMs / (1000 * 60 * 60 * 24 * 30.44);

            if (diffMonths >= unlockIntervalMonths) {
              promoteToSemester(student, 8);
              recomputeCaseLogAccessMode(student);
              await student.save();
              await logUnlockEvent(student, degree, 7, 8, 'auto');
              console.log(`[Cron] Auto-promoted student ${student.medId} (${degree}) to Sem 8`);
            }
          }

          else if (student.currentSemester === 8) {
            // Exam-gated path Sem 8 -> 9
            const latestAttempt = getLatestPassedAttempt(student, 8);
            if (latestAttempt && latestAttempt.cooldownEndsAt && now >= new Date(latestAttempt.cooldownEndsAt)) {
              promoteToSemester(student, 9);
              recomputeCaseLogAccessMode(student);
              await student.save();
              await logUnlockEvent(student, degree, 8, 9, 'exam-gated');
              console.log(`[Cron] Exam-gated promoted student ${student.medId} (${degree}) to Sem 9`);
            }
          }
        }
      }

      // Safety recompute for all students across all degrees
      for (const degree of VALID_DEGREES) {
        const model = getStudentModel(degree);
        const allStudents = await model.find({});
        for (const student of allStudents) {
          const oldMode = student.caseLogAccessMode;
          recomputeCaseLogAccessMode(student);
          if (student.caseLogAccessMode !== oldMode || student.isModified('caseLogAccessMode')) {
            await student.save();
          }
        }
      }
      console.log('[Cron] Semester unlock cron completed successfully.');
    } catch (err) {
      console.error('[Cron] Error running semester unlock cron:', err.message);
    }
  }

  function startSemesterUnlockJob() {
    // Run daily at 02:00 AM server time
    cron.schedule('0 2 * * *', runSemesterUnlockCron);
    console.log('[Cron] Unified Semester Unlock cron job scheduled (daily at 02:00)');
  }

  module.exports = {
    startSemesterUnlockJob,
    runSemesterUnlockCron
  };
