const MBBSStudent = require('../models/MBBSStudent');
const BAMSStudent = require('../models/BAMSStudent');
const BHMSStudent = require('../models/BHMSStudent');
const { DEGREES } = require('../../shared/constants/degrees');

const MODEL_MAP = {
  [DEGREES.MBBS]: MBBSStudent,
  [DEGREES.BAMS]: BAMSStudent,
  [DEGREES.BHMS]: BHMSStudent,
};

function getStudentModel(degree) {
  const model = MODEL_MAP[degree?.toLowerCase()];
  if (!model) throw new Error(`Invalid degree: ${degree}`);
  return model;
}

module.exports = getStudentModel;
