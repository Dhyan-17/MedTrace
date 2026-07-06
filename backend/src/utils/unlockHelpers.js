const UnlockLog = require('../models/UnlockLog');

function promoteToSemester(student, newSemester) {
  student.currentSemester = newSemester;
  
  if (!student.semesterProgress) {
    student.semesterProgress = {};
  }
  
  const semKey = `sem${newSemester}`;
  student.semesterProgress[semKey] = {
    unlockedAt: new Date(),
    status: 'active'
  };

  // Mark all previous semesters (from 7 up to newSemester-1) as completed
  for (let s = 7; s < newSemester; s++) {
    const prevKey = `sem${s}`;
    if (!student.semesterProgress[prevKey]) {
      student.semesterProgress[prevKey] = {};
    }
    student.semesterProgress[prevKey].status = 'completed';
    if (!student.semesterProgress[prevKey].unlockedAt) {
      student.semesterProgress[prevKey].unlockedAt = new Date();
    }
  }
}

function getLatestPassedAttempt(student, semester) {
  if (!student.examAttempts || student.examAttempts.length === 0) return null;
  const passedAttempts = student.examAttempts.filter(
    (attempt) => attempt.semester === semester && attempt.passed === true
  );
  if (passedAttempts.length === 0) return null;
  // sort by attemptDate descending to get the latest
  passedAttempts.sort((a, b) => new Date(b.attemptDate) - new Date(a.attemptDate));
  return passedAttempts[0];
}

async function logUnlockEvent(student, degree, fromSem, toSem, method, adminId = null) {
  const methodMap = {
    'auto': 'time-based',
    'exam-gated': 'exam-based',
    'admin-override': 'admin-override'
  };
  
  await UnlockLog.create({
    student: student._id,
    studentModel: `${degree.toUpperCase()}Student`,
    semesterUnlocked: toSem,
    method: methodMap[method] || method,
    triggeredBy: adminId,
    unlockedAt: new Date(),
  });
}

function recomputeCaseLogAccessMode(student) {
  if (student.currentSemester === 7) {
    student.caseLogAccessMode = 'practice';
  } else if (student.currentSemester === 8 || student.currentSemester === 9) {
    student.caseLogAccessMode = 'real';
  }
}

function initializeSemesterProgress(enrolledSemester) {
  const progress = {
    sem7: { status: 'locked' },
    sem8: { status: 'locked' },
    sem9: { status: 'locked' }
  };
  const now = new Date();
  if (enrolledSemester === 7) {
    progress.sem7 = { unlockedAt: now, status: 'active' };
  } else if (enrolledSemester === 8) {
    progress.sem7 = { unlockedAt: now, status: 'completed' };
    progress.sem8 = { unlockedAt: now, status: 'active' };
  } else if (enrolledSemester === 9) {
    progress.sem7 = { unlockedAt: now, status: 'completed' };
    progress.sem8 = { unlockedAt: now, status: 'completed' };
    progress.sem9 = { unlockedAt: now, status: 'active' };
  }
  return progress;
}

module.exports = {
  promoteToSemester,
  getLatestPassedAttempt,
  logUnlockEvent,
  recomputeCaseLogAccessMode,
  initializeSemesterProgress,
};
