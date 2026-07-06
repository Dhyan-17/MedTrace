const mongoose = require('mongoose');

// Admin accounts are NEVER self-signed — seeded only via seed.js
const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin'], default: 'admin', immutable: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);
