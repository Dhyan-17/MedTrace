const mongoose = require('mongoose');
const buildStudentSchema = require('./schemas/baseStudentSchema');
const { DEGREES } = require('../../shared/constants/degrees');

module.exports = mongoose.model('MBBSStudent', buildStudentSchema(DEGREES.MBBS));
