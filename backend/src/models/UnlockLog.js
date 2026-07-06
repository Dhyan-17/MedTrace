const mongoose = require('mongoose');

// Audit trail for all semester unlock events
const unlockLogSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'studentModel' },
  studentModel: { type: String, required: true, enum: ['MBBSStudent', 'BAMSStudent', 'BHMSStudent'] },
  semesterUnlocked: { type: Number, required: true },
  method: {
    type: String,
    enum: ['time-based', 'exam-based', 'admin-override'],
    required: true,
  },
  // Only set for admin-override unlocks
  triggeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  unlockedAt: { type: Date, default: Date.now },
});

unlockLogSchema.index({ student: 1, unlockedAt: -1 });

module.exports = mongoose.model('UnlockLog', unlockLogSchema);
