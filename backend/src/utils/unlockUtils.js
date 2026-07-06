/**
 * Semester unlock utilities — single source of truth for all unlock logic.
 * The frontend only reads and displays; all access decisions happen here.
 */

/**
 * Compute initial unlock state for a new student based on their enrollment semester.
 *
 * Rules:
 *   enrollmentSemester 7 or 8  -> accessMode "auto",  unlockedSemesters [1..enrollmentSemester]
 *   enrollmentSemester 9       -> accessMode "exam-gated", unlockedSemesters [1..7]
 *
 * NOTE: Sem-8 entry is treated identically to Sem-7 ("auto" mode).
 * If Sem-8 should be a hybrid case, update this function and document clearly.
 *
 * @param {number} enrollmentSemester
 * @returns {{ accessMode: string, unlockedSemesters: number[], currentSemester: number }}
 */
function computeInitialUnlockState(enrollmentSemester) {
  if (enrollmentSemester === 7 || enrollmentSemester === 8) {
    const unlocked = Array.from({ length: enrollmentSemester }, (_, i) => i + 1);
    return {
      accessMode: 'auto',
      unlockedSemesters: unlocked,
      currentSemester: enrollmentSemester,
    };
  }

  if (enrollmentSemester === 9) {
    // Sem-9 entry starts with 1..7 unlocked, needs to earn 8 and 9 via exams
    return {
      accessMode: 'exam-gated',
      unlockedSemesters: [1, 2, 3, 4, 5, 6, 7],
      currentSemester: 7,
    };
  }

  // Should never reach here — enforced by Zod schema and controller validation
  throw new Error(`Invalid enrollmentSemester: ${enrollmentSemester}. Must be 7, 8, or 9.`);
}

/**
 * Compute the next unlock ETA for an "auto" student.
 * Returns null if the student is already at the maximum semester (9).
 *
 * @param {Date} lastUnlockDate
 * @param {number} currentSemester
 * @param {number} unlockIntervalMonths
 * @returns {{ date: Date|null, daysRemaining: number|null }}
 */
function computeNextAutoUnlockEta(lastUnlockDate, currentSemester, unlockIntervalMonths) {
  if (currentSemester >= 9) {
    return { date: null, daysRemaining: null };
  }

  const nextUnlockDate = new Date(lastUnlockDate);
  nextUnlockDate.setMonth(nextUnlockDate.getMonth() + unlockIntervalMonths);

  const now = new Date();
  const daysRemaining = Math.max(0, Math.ceil((nextUnlockDate - now) / (1000 * 60 * 60 * 24)));

  return { date: nextUnlockDate, daysRemaining };
}

/**
 * Compute the unlock date and days remaining for an exam-gated student who passed an exam.
 *
 * @param {Date} passedAt
 * @param {number} appliedCooldownDays — snapshotted from pass-time
 * @returns {{ unlockDate: Date, daysRemaining: number }}
 */
function computeExamUnlockEta(passedAt, appliedCooldownDays) {
  const unlockDate = new Date(passedAt);
  unlockDate.setDate(unlockDate.getDate() + appliedCooldownDays);
  const now = new Date();
  const daysRemaining = Math.max(0, Math.ceil((unlockDate - now) / (1000 * 60 * 60 * 24)));
  return { unlockDate, daysRemaining };
}

module.exports = {
  computeInitialUnlockState,
  computeNextAutoUnlockEta,
  computeExamUnlockEta,
};
