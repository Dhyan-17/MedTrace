const getStudentModel = require('../utils/getStudentModel');
const Book = require('../models/Book');
const BookAccessLog = require('../models/BookAccessLog');
const SystemSettings = require('../models/SystemSettings');
const { computeNextAutoUnlockEta, computeExamUnlockEta } = require('../utils/unlockUtils');

/**
 * GET /api/academics/overview
 */
async function getOverview(req, res, next) {
  try {
    const user = req.fullUser;
    const { totalClasses, attendedClasses } = user.attendance;
    const attendancePercent =
      totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        currentSemester: user.currentSemester,
        marks: user.academicDetails?.marks || {},
        attendance: {
          totalClasses,
          attendedClasses,
          attendancePercent,
        },
        dailyCheckins: user.dailyCheckins,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/academics/checkin
 * Idempotent — calling twice for the same date is a no-op.
 */
async function dailyCheckin(req, res, next) {
  try {
    const user = req.fullUser;
    const dateInput = req.body.date ? new Date(req.body.date) : new Date();
    // Normalize to start of day (UTC) to avoid timezone duplicates
    const dateOnly = new Date(
      Date.UTC(dateInput.getUTCFullYear(), dateInput.getUTCMonth(), dateInput.getUTCDate())
    );

    // Check for existing checkin for this date
    const existing = user.dailyCheckins.find(
      (c) => new Date(c.date).toISOString().slice(0, 10) === dateOnly.toISOString().slice(0, 10)
    );

    if (existing) {
      return res.status(200).json({
        success: true,
        data: { alreadyCheckedIn: true, checkin: existing },
      });
    }

    // Add new checkin (atomic push to avoid race condition)
    const StudentModel = getStudentModel(user.degree);
    await StudentModel.findByIdAndUpdate(user._id, {
      $push: { dailyCheckins: { date: dateOnly, completed: true } },
    });

    return res.status(201).json({
      success: true,
      data: { alreadyCheckedIn: false, checkin: { date: dateOnly, completed: true } },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/academics/books?semester=&field=
 * - Semesters 1-6 always open (skip unlock check)
 * - Locked books: return with locked:true, unlockEta, NO fileUrl
 */
async function getBooks(req, res, next) {
  try {
    const user = req.fullUser;
    const semester = req.query.semester ? parseInt(req.query.semester, 10) : undefined;
    const field = req.query.field;

    const filter = {};
    if (semester) filter.semester = semester;
    if (field) filter.fieldTag = field;

    const books = await Book.find(filter).select('-__v');

    const settings = await SystemSettings.findById('global');
    const unlockIntervalMonths =
      settings?.unlockIntervalMonths ?? parseInt(process.env.UNLOCK_INTERVAL_MONTHS, 10);

    const result = await Promise.all(
      books.map(async (book) => {
        const bookObj = book.toObject();

        // Semesters 1-6 are always open
        if (book.semester <= 6) {
          return { ...bookObj, locked: false };
        }

        // Check if this semester is unlocked for the student
        const isUnlocked = user.unlockedSemesters.includes(book.semester);

        if (isUnlocked) {
          return { ...bookObj, locked: false };
        }

        // Compute unlock ETA and hide fileUrl
        let unlockEta = null;
        if (user.accessMode === 'auto') {
          unlockEta = computeNextAutoUnlockEta(
            user.lastUnlockDate,
            user.currentSemester,
            unlockIntervalMonths
          );
        } else if (user.enrolledSemester === 9) {
          const attempt = user.examAttempts.find(
            (a) => a.semester === book.semester && a.passed === true
          );
          if (attempt) {
            const cooldown = user.cooldownOverrideDays ?? 30;
            const eta = computeExamUnlockEta(attempt.attemptDate, cooldown);
            unlockEta = { date: eta.unlockDate, daysRemaining: eta.daysRemaining };
          }
        }

        return {
          ...bookObj,
          locked: true,
          fileUrl: null, // Never expose fileUrl for locked content
          unlockEta,
        };
      })
    );

    return res.status(200).json({ success: true, data: { books: result } });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/academics/books/:id/access
 * Logs access, increments counter, returns fileUrl (only if unlocked).
 */
async function accessBook(req, res, next) {
  try {
    const user = req.fullUser;
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found', code: 'NOT_FOUND' });
    }

    // Re-check access server-side — don't trust GET list filtering alone
    const isOpen = book.semester <= 6;
    const isUnlocked = user.unlockedSemesters.includes(book.semester);

    if (!isOpen && !isUnlocked) {
      return res.status(403).json({
        success: false,
        message: `Semester ${book.semester} is locked`,
        code: 'SEMESTER_LOCKED',
      });
    }

    await Promise.all([
      BookAccessLog.create({
        book: book._id,
        student: user._id,
        studentModel: `${user.degree.toUpperCase()}Student`,
      }),
      Book.findByIdAndUpdate(book._id, { $inc: { accessCount: 1 } }),
    ]);

    return res.status(200).json({
      success: true,
      data: { fileUrl: book.fileUrl, title: book.title },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/academics/unlock-status
 */
async function getUnlockStatus(req, res, next) {
  try {
    const user = req.fullUser;
    const settings = await SystemSettings.findById('global');
    const unlockIntervalMonths =
      settings?.unlockIntervalMonths ?? parseInt(process.env.UNLOCK_INTERVAL_MONTHS, 10);

    let nextUnlock = { semester: null, date: null, daysRemaining: null, blockedByExam: false };

    if (user.accessMode === 'auto' && user.currentSemester < 9) {
      const eta = computeNextAutoUnlockEta(
        user.lastUnlockDate,
        user.currentSemester,
        unlockIntervalMonths
      );
      nextUnlock = {
        semester: user.currentSemester + 1,
        date: eta.date,
        daysRemaining: eta.daysRemaining,
        blockedByExam: false,
      };
    } else if (user.enrolledSemester === 9) {
      const nextLockedSem = [8, 9].find((s) => !user.unlockedSemesters.includes(s));
      if (nextLockedSem) {
        const passedAttempt = user.examAttempts.find(
          (a) => a.semester === nextLockedSem && a.passed === true
        );

        if (passedAttempt) {
          const cooldown = user.cooldownOverrideDays ?? 30;
          const eta = computeExamUnlockEta(passedAttempt.attemptDate, cooldown);
          nextUnlock = {
            semester: nextLockedSem,
            date: eta.unlockDate,
            daysRemaining: eta.daysRemaining,
            blockedByExam: false,
          };
        } else {
          nextUnlock = {
            semester: nextLockedSem,
            date: null,
            daysRemaining: null,
            blockedByExam: true,
          };
        }
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        currentSemester: user.currentSemester,
        unlockedSemesters: user.unlockedSemesters,
        accessMode: user.accessMode,
        nextUnlock,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getOverview, dailyCheckin, getBooks, accessBook, getUnlockStatus };
