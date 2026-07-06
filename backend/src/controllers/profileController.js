const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const getStudentModel = require('../utils/getStudentModel');
const { z } = require('zod');

/**
 * GET /api/profile
 */
async function getProfile(req, res, next) {
  try {
    const user = req.fullUser;
    const obj = user.toObject({ virtuals: true });
    delete obj.passwordHash;
    return res.status(200).json({ success: true, data: { user: obj } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/profile/personal-info
 */
async function updatePersonalInfo(req, res, next) {
  try {
    const schema = z.object({
      name: z.string().min(2).trim().optional(),
      profile: z.object({
        gender: z.string().optional(),
        dob: z.string().optional(),
        bloodGroup: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        emergencyContactName: z.string().optional(),
        emergencyContactPhone: z.string().optional(),
      }).optional(),
    }).strict();

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors.map(e => e.message).join('; '), code: 'VALIDATION_ERROR' });
    }

    const StudentModel = getStudentModel(req.fullUser.degree);
    const updated = await StudentModel.findByIdAndUpdate(req.fullUser._id, parsed.data, { new: true });
    const obj = updated.toObject({ virtuals: true });
    delete obj.passwordHash;
    return res.status(200).json({ success: true, data: { user: obj } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/profile/academic-details
 */
async function updateAcademicDetails(req, res, next) {
  try {
    const schema = z.object({
      academicDetails: z.object({
        course: z.string().optional(),
        batch: z.number({ coerce: true }).optional(),
        institution: z.string().optional(),
        university: z.string().optional(),
        rollNumber: z.string().optional(),
      }).optional(),
    }).strict();

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors.map(e => e.message).join('; '), code: 'VALIDATION_ERROR' });
    }

    const StudentModel = getStudentModel(req.fullUser.degree);
    const updated = await StudentModel.findByIdAndUpdate(req.fullUser._id, parsed.data, { new: true });
    const obj = updated.toObject({ virtuals: true });
    delete obj.passwordHash;
    return res.status(200).json({ success: true, data: { user: obj } });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/profile/documents (multipart)
 */
async function uploadDocument(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded', code: 'NO_FILE' });
    }

    const label = req.body.label || req.file.originalname;
    const fileUrl = `/uploads/documents/${req.file.filename}`;

    const StudentModel = getStudentModel(req.fullUser.degree);
    await StudentModel.findByIdAndUpdate(req.fullUser._id, {
      $push: { documents: { label, fileUrl, uploadedAt: new Date() } },
    });

    return res.status(201).json({ success: true, data: { fileUrl, label } });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/profile/documents/:docId
 */
async function deleteDocument(req, res, next) {
  try {
    const user = req.fullUser;
    const doc = user.documents.id(req.params.docId);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found', code: 'NOT_FOUND' });
    }

    // Remove file from disk
    try {
      const filePath = path.join(process.cwd(), doc.fileUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch { /* non-fatal */ }

    const StudentModel = getStudentModel(user.degree);
    await StudentModel.findByIdAndUpdate(user._id, { $pull: { documents: { _id: req.params.docId } } });
    return res.status(200).json({ success: true, data: { message: 'Document deleted' } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/profile/security/password
 */
async function changePassword(req, res, next) {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8),
      confirmNewPassword: z.string(),
    }).strict().refine(d => d.newPassword === d.confirmNewPassword, {
      message: 'New passwords do not match',
      path: ['confirmNewPassword'],
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors.map(e => e.message).join('; '), code: 'VALIDATION_ERROR' });
    }

    const StudentModel = getStudentModel(req.fullUser.degree);
    const user = await StudentModel.findById(req.fullUser._id).select('+passwordHash');
    const match = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect', code: 'INVALID_CREDENTIALS' });
    }

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await user.save();

    return res.status(200).json({ success: true, data: { message: 'Password changed successfully' } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updatePersonalInfo, updateAcademicDetails, uploadDocument, deleteDocument, changePassword };
