const mongoose = require('mongoose');
const buildStudentSchema = require('./schemas/baseStudentSchema');
const { DEGREES } = require('../../shared/constants/degrees');

module.exports = mongoose.model('BHMSStudent', buildStudentSchema(DEGREES.BHMS));
