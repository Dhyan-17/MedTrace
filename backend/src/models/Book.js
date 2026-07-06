const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    semester: { type: Number, required: true, min: 1, max: 9 },
    fieldTag: { type: String, required: true, trim: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    accessCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

bookSchema.index({ semester: 1, fieldTag: 1 });

module.exports = mongoose.model('Book', bookSchema);
