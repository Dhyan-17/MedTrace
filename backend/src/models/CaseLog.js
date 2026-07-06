const mongoose = require('mongoose');
const Counter = require('./Counter');

// Real case log — Semester 9 students only
// Faculty approval flow is STUBBED as admin-only for now.
// TODO: Add faculty role when faculty accounts are modelled.
const caseLogSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'studentModel' },
    studentModel: { type: String, required: true, enum: ['MBBSStudent', 'BAMSStudent', 'BHMSStudent'] },
    // Human-readable auto-incremented identifier, e.g. CL-156
    caseNumber: { type: String, unique: true },
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true },
    patient: {
      name: String,
      age: Number,
      gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    },
    diagnosis: String,
    historyNotes: String,
    examinationNotes: String,
    treatmentNotes: String,
    // Students can only set: "draft" | "pending_review"
    // Admin/faculty set: "approved" | "rejected"
    status: {
      type: String,
      enum: ['draft', 'pending_review', 'approved', 'rejected'],
      default: 'draft',
    },
    facultyFeedback: { type: String, default: null },
    // reviewedBy would reference a faculty User or Admin — stubbed as Admin ref for now
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

caseLogSchema.index({ student: 1, status: 1 });
caseLogSchema.index({ student: 1, createdAt: -1 });

// Auto-generate caseNumber before first save
caseLogSchema.pre('save', async function (next) {
  if (this.isNew && !this.caseNumber) {
    const seq = await Counter.nextSeq('caseNumber');
    this.caseNumber = `CL-${seq}`;
  }
  next();
});

module.exports = mongoose.model('CaseLog', caseLogSchema);
