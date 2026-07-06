const mongoose = require('mongoose');

// Singleton document — only ONE record should ever exist.
// Enforced by a fixed _id of 'global' and upsert pattern throughout the codebase.
const systemSettingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'global' },
  defaultCooldownDays: { type: Number, default: 30 },
  unlockIntervalMonths: { type: Number, default: 6 },
});

module.exports = mongoose.model('SystemSettings', systemSettingsSchema);
