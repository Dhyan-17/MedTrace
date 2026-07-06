const { VALID_DEGREES } = require('../../shared/constants/degrees');

function validateDegree(req, res, next) {
  const degree = req.params.degree?.toLowerCase();
  if (!VALID_DEGREES.includes(degree)) {
    return res.status(400).json({
      success: false,
      message: `Invalid degree parameter: ${req.params.degree}`,
      code: 'INVALID_DEGREE',
    });
  }
  req.params.degree = degree; // normalize casing
  next();
}

module.exports = validateDegree;
