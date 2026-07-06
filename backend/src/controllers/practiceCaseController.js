const PracticeCase = require('../models/PracticeCase');
const { z } = require('zod');

const practiceCaseSchema = z.object({
  type: z.enum(['simulated_case', 'case_discussion_log', 'guided_template']),
  caseCategory: z.enum(['Medicine', 'Surgery', 'Pediatrics', 'ENT', 'OBG', 'Orthopedics', 'Radiology', 'Psychiatry', 'Other']),
  title: z.string().min(1),
  freeText: z.string().optional(),
  guidedFields: z.object({
    historyTaking: z.string().optional(),
    examinationFindings: z.string().optional(),
    differentialDiagnosis: z.string().optional(),
  }).optional(),
}).strict().refine((data) => {
  if (data.type === 'guided_template' && !data.guidedFields) return false;
  if (data.type !== 'guided_template' && !data.freeText) return false;
  return true;
}, { message: 'guided_template requires guidedFields; other types require freeText' });

/**
 * GET /api/case-log/practice?type=&category=
 * Sem-9 students can READ their own past practice cases but not create new ones.
 */
async function getPracticeCases(req, res, next) {
  try {
    const filter = { student: req.fullUser._id };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.category) filter.caseCategory = req.query.category;

    const cases = await PracticeCase.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: { cases } });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/case-log/practice
 * Blocked for Sem-9 students — they've graduated out of practice mode.
 */
async function createPracticeCase(req, res, next) {
  try {
    const user = req.fullUser;
    if (user.currentSemester >= 8) {
      return res.status(403).json({
        success: false,
        message: 'Practice Mode is closed for Semester 8 and 9 students. Use the Real Case Log instead.',
        code: 'PRACTICE_MODE_CLOSED',
      });
    }

    const parsed = practiceCaseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors.map(e => e.message).join('; '), code: 'VALIDATION_ERROR' });
    }

    const practiceCase = await PracticeCase.create({
      student: user._id,
      studentModel: `${user.degree.toUpperCase()}Student`,
      ...parsed.data,
    });

    return res.status(201).json({ success: true, data: { case: practiceCase } });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/case-log/practice/:id
 */
async function getPracticeCaseById(req, res, next) {
  try {
    const pc = await PracticeCase.findOne({ _id: req.params.id, student: req.fullUser._id });
    if (!pc) return res.status(404).json({ success: false, message: 'Case not found', code: 'NOT_FOUND' });
    return res.status(200).json({ success: true, data: { case: pc } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/case-log/practice/:id
 */
async function updatePracticeCase(req, res, next) {
  try {
    const user = req.fullUser;
    if (user.currentSemester >= 8) {
      return res.status(403).json({
        success: false,
        message: 'Practice Mode is closed for Semester 8 and 9 students.',
        code: 'PRACTICE_MODE_CLOSED',
      });
    }

    const parsed = practiceCaseSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors.map(e => e.message).join('; '), code: 'VALIDATION_ERROR' });
    }

    const pc = await PracticeCase.findOneAndUpdate(
      { _id: req.params.id, student: user._id },
      parsed.data,
      { new: true, runValidators: true }
    );

    if (!pc) return res.status(404).json({ success: false, message: 'Case not found', code: 'NOT_FOUND' });
    return res.status(200).json({ success: true, data: { case: pc } });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/case-log/practice/:id/submit-review
 * Sets reviewStatus to "pending".
 */
async function submitForReview(req, res, next) {
  try {
    const pc = await PracticeCase.findOneAndUpdate(
      { _id: req.params.id, student: req.fullUser._id },
      { reviewStatus: 'pending' },
      { new: true }
    );
    if (!pc) return res.status(404).json({ success: false, message: 'Case not found', code: 'NOT_FOUND' });
    return res.status(200).json({ success: true, data: { case: pc } });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/case-log/practice/progress
 * Drives the Progress Tracker chart.
 */
async function getPracticeProgress(req, res, next) {
  try {
    const agg = await PracticeCase.aggregate([
      { $match: { student: req.fullUser._id } },
      { $group: { _id: '$caseCategory', count: { $sum: 1 } } },
      { $project: { category: '$_id', count: 1, _id: 0 } },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        byCategory: agg,
        totalCases: agg.reduce((sum, item) => sum + item.count, 0),
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPracticeCases,
  createPracticeCase,
  getPracticeCaseById,
  updatePracticeCase,
  submitForReview,
  getPracticeProgress,
};
