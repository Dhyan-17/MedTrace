const mongoose = require('mongoose');

// Practice case log — Semester 7 & 8 students (Practice Mode)
// Sem-9 students can still READ their historical practice cases but cannot create new ones.
const practiceCaseSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'studentModel' },
    studentModel: { type: String, required: true, enum: ['MBBSStudent', 'BAMSStudent', 'BHMSStudent'] },
    // Discriminates between the three practice modes
    type: {
      type: String,
      enum: ['simulated_case', 'case_discussion_log', 'guided_template'],
      required: true,
    },
    caseCategory: {
      type: String,
      enum: require('../../shared/constants/degrees').ALL_VALID_CATEGORIES,
      required: true,
    },
    title: { type: String, required: true, trim: true },
    // Used by simulated_case and case_discussion_log types
    freeText: { type: String, default: null },
    // Used only when type === "guided_template"
    guidedFields: {
      historyTaking: { type: String, default: null },
      examinationFindings: { type: String, default: null },
      differentialDiagnosis: { type: String, default: null },
    },
    reviewStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'reviewed'],
      default: 'not_submitted',
    },
    // Peer/faculty reviewer — stubbed as Admin ref until a reviewer role is built
    // TODO: create a reviewer/faculty role and switch this ref accordingly
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    reviewComment: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

practiceCaseSchema.index({ student: 1, caseCategory: 1 });
practiceCaseSchema.index({ student: 1, type: 1 });

module.exports = mongoose.model('PracticeCase', practiceCaseSchema);
