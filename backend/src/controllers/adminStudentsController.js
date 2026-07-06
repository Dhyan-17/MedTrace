const getStudentModel = require('../utils/getStudentModel');
const UnlockLog = require('../models/UnlockLog');
const SystemSettings = require('../models/SystemSettings');
const { computeExamUnlockEta } = require('../utils/unlockUtils');
const { promoteToSemester, recomputeCaseLogAccessMode, logUnlockEvent } = require('../utils/unlockHelpers');

/**
 * GET /api/admin/:degree/students?semester=&batch=&status=&search=&sort=&page=&limit=
 */
async function getStudents(req, res, next) {
  try {
    const {
      semester, batch, status, search,
      sort = 'createdAt_desc',
      page = 1,
      limit = 20,
    } = req.query;

    const StudentModel = getStudentModel(req.params.degree);

    const filter = {};
    if (semester) filter.currentSemester = parseInt(semester, 10);
    if (batch) filter['academicDetails.batch'] = parseInt(batch, 10);
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { medId: { $regex: search, $options: 'i' } },
      ];
    }

    const sortMap = {
      semester_asc: { currentSemester: 1 },
      semester_desc: { currentSemester: -1 },
      name_asc: { fullName: 1 },
      createdAt_desc: { createdAt: -1 },
    };
    const sortObj = sortMap[sort] || { createdAt: -1 };

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [students, total] = await Promise.all([
      StudentModel.find(filter).sort(sortObj).skip(skip).limit(parseInt(limit, 10)),
      StudentModel.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: { students, total, page: parseInt(page, 10), limit: parseInt(limit, 10) },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/:degree/students/:id
 */
async function getStudentById(req, res, next) {
  try {
    const StudentModel = getStudentModel(req.params.degree);
    const student = await StudentModel.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found', code: 'NOT_FOUND' });

    const unlockHistory = await UnlockLog.find({ student: student._id }).sort({ unlockedAt: -1 }).populate('triggeredBy', 'name email');

    // Cooldown state (for exam-gated students)
    let cooldownState = null;
    if (student.enrolledSemester === 9) {
      const settings = await SystemSettings.findById('global');
      // Cooldown state checks student's embedded examAttempts for pending unlocks
      const pendingAttempts = student.examAttempts.filter(
        (a) => a.passed === true && !student.unlockedSemesters.includes(a.semester)
      );

      cooldownState = pendingAttempts.map((a) => {
        const cooldown = student.cooldownOverrideDays ?? 30; // default to 30 days
        const unlockDate = new Date(a.attemptDate);
        unlockDate.setDate(unlockDate.getDate() + cooldown);
        const now = new Date();
        const daysRemaining = Math.max(0, Math.ceil((unlockDate - now) / (1000 * 60 * 60 * 24)));

        return {
          targetSemester: a.semester,
          examPassedOn: a.attemptDate,
          cooldownDays: cooldown,
          unlockDate,
          daysRemaining,
        };
      });
    }

    const obj = student.toObject({ virtuals: true });
    delete obj.passwordHash;

    return res.status(200).json({
      success: true,
      data: { student: obj, unlockHistory, cooldownState },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/admin/:degree/students/:id/status
 */
async function updateStudentStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['active', 'pending', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status', code: 'VALIDATION_ERROR' });
    }

    const StudentModel = getStudentModel(req.params.degree);
    const student = await StudentModel.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found', code: 'NOT_FOUND' });

    return res.status(200).json({ success: true, data: { student } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/admin/:degree/students/:id/unlock-override
 * Force-unlocks a given semester.
 */
async function unlockOverride(req, res, next) {
  try {
    const { semester } = req.body;
    if (!semester || typeof semester !== 'number' || semester < 1 || semester > 9) {
      return res.status(400).json({ success: false, message: 'Invalid semester', code: 'VALIDATION_ERROR' });
    }

    const StudentModel = getStudentModel(req.params.degree);
    const student = await StudentModel.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found', code: 'NOT_FOUND' });

    // Idempotent — already unlocked is a no-op
    if (student.unlockedSemesters.includes(semester)) {
      return res.status(200).json({
        success: true,
        data: { message: 'Semester already unlocked', student },
      });
    }

    promoteToSemester(student, semester);
    recomputeCaseLogAccessMode(student);
    await student.save();

    await logUnlockEvent(student, req.params.degree, student.currentSemester, semester, 'admin-override', req.admin.sub);

    const obj = student.toObject({ virtuals: true });
    delete obj.passwordHash;

    return res.status(200).json({ success: true, data: { student: obj } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/admin/:degree/students/:id/cooldown-override
 * null clears the override; negative values rejected.
 */
async function cooldownOverride(req, res, next) {
  try {
    const { cooldownOverrideDays } = req.body;

    if (cooldownOverrideDays !== null && cooldownOverrideDays !== undefined) {
      if (typeof cooldownOverrideDays !== 'number' || cooldownOverrideDays < 0) {
        return res.status(400).json({
          success: false,
          message: 'cooldownOverrideDays must be null (clear override) or a non-negative number',
          code: 'VALIDATION_ERROR',
        });
      }
    }

    const StudentModel = getStudentModel(req.params.degree);
    const student = await StudentModel.findByIdAndUpdate(
      req.params.id,
      { cooldownOverrideDays: cooldownOverrideDays ?? null },
      { new: true }
    );

    if (!student) return res.status(404).json({ success: false, message: 'Student not found', code: 'NOT_FOUND' });

    return res.status(200).json({ success: true, data: { student } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStudents, getStudentById, updateStudentStatus, unlockOverride, cooldownOverride };
