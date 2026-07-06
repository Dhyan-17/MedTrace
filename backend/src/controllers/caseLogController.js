const CaseLog = require('../models/CaseLog');
const { z } = require('zod');

const caseSchema = z.object({
  title: z.string().min(1),
  department: z.string().min(1),
  patient: z.object({
    name: z.string().optional(),
    age: z.number({ coerce: true }).optional(),
    gender: z.enum(['Male', 'Female', 'Other']).optional(),
  }).optional(),
  diagnosis: z.string().optional(),
  historyNotes: z.string().optional(),
  examinationNotes: z.string().optional(),
  treatmentNotes: z.string().optional(),
  // Students can only set draft or pending_review; approved/rejected are admin-only
  status: z.enum(['draft', 'pending_review']).optional().default('draft'),
}).strict();

/**
 * GET /api/case-log?status=&department=
 */
async function getCaseLogs(req, res, next) {
  try {
    const user = req.fullUser;
    const filter = { student: user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.department) filter.department = req.query.department;

    const cases = await CaseLog.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: { cases } });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/case-log
 */
async function createCaseLog(req, res, next) {
  try {
    const parsed = caseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors.map(e => e.message).join('; '), code: 'VALIDATION_ERROR' });
    }

    const caseLog = await CaseLog.create({
      student: req.fullUser._id,
      studentModel: `${req.user.degree.toUpperCase()}Student`,
      ...parsed.data,
    });

    return res.status(201).json({ success: true, data: { case: caseLog } });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/case-log/:id
 */
async function getCaseLogById(req, res, next) {
  try {
    const caseLog = await CaseLog.findOne({ _id: req.params.id, student: req.fullUser._id });
    if (!caseLog) {
      return res.status(404).json({ success: false, message: 'Case not found', code: 'NOT_FOUND' });
    }
    return res.status(200).json({ success: true, data: { case: caseLog } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/case-log/:id
 * Students can only update to draft or pending_review statuses.
 */
async function updateCaseLog(req, res, next) {
  try {
    const parsed = caseSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors.map(e => e.message).join('; '), code: 'VALIDATION_ERROR' });
    }

    const caseLog = await CaseLog.findOneAndUpdate(
      { _id: req.params.id, student: req.fullUser._id },
      parsed.data,
      { new: true, runValidators: true }
    );

    if (!caseLog) {
      return res.status(404).json({ success: false, message: 'Case not found', code: 'NOT_FOUND' });
    }

    return res.status(200).json({ success: true, data: { case: caseLog } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCaseLogs, createCaseLog, getCaseLogById, updateCaseLog };
