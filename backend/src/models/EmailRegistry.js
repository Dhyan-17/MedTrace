const mongoose = require('mongoose');
const { Schema } = mongoose;
const { VALID_DEGREES } = require('../../shared/constants/degrees');

const emailRegistrySchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    degree: { type: String, enum: VALID_DEGREES, required: true },
  },
  { timestamps: true, collection: 'email_registries' }
);

emailRegistrySchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('EmailRegistry', emailRegistrySchema);
