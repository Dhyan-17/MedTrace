const mongoose = require('mongoose');

// Audit trail for book accesses — allows date-range queries for analytics
// (e.g. "top accessed books in last 7/30 days") rather than just a raw counter
const bookAccessLogSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'studentModel' },
  studentModel: { type: String, required: true, enum: ['MBBSStudent', 'BAMSStudent', 'BHMSStudent'] },
  accessedAt: { type: Date, default: Date.now },
});

bookAccessLogSchema.index({ book: 1, accessedAt: -1 });
bookAccessLogSchema.index({ accessedAt: -1 });

module.exports = mongoose.model('BookAccessLog', bookAccessLogSchema);
