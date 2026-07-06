/**
 * Shared academic validation utilities.
 * 
 * ASSUMPTION: All three courses (MBBS, BAMS, BHMS) are treated as having identical duration structure:
 *   - 4.5 years academic (Semesters 1-9, 6 months each)
 *   - 1 year compulsory internship
 *   - 5.5 years regular duration
 *   - 10-year maximum permissible completion window.
 * 
 * TODO: If BAMS/BHMS differ in duration at this university, update the COURSE_DURATION_CONFIG
 * below to be per-course (e.g. mapping each course to its config) and look it up by student's course.
 */
const COURSE_DURATION_CONFIG = {
  regularAcademicYears: 4.5,
  internshipYears: 1.0,
  maxPermissibleYears: 10.0,
  semesterDurationYears: 0.5,
  totalSemesters: 9
};

/**
 * Computes the valid enrollment year range for a given semester.
 * 
 * @param {number} semester 
 * @param {number} [currentYear] - Defaults to system's current year
 * @returns {{ lowerBound: number, upperBound: number }}
 */
function getValidEnrollmentYearRange(semester, currentYear = new Date().getFullYear()) {
  // Upper bound (normal progress / no skipping)
  const minYearsRequired = Math.floor((semester - 1) * COURSE_DURATION_CONFIG.semesterDurationYears);
  const upperBound = currentYear - minYearsRequired;

  // Lower bound (max course duration cap)
  const remainingSemesters = COURSE_DURATION_CONFIG.totalSemesters - semester + 1;
  const remainingAcademicYears = remainingSemesters * COURSE_DURATION_CONFIG.semesterDurationYears;
  const remainingTotalYears = remainingAcademicYears + COURSE_DURATION_CONFIG.internshipYears;
  const maxYearsElapsed = COURSE_DURATION_CONFIG.maxPermissibleYears - remainingTotalYears;
  const lowerBound = currentYear - Math.floor(maxYearsElapsed);

  return { lowerBound, upperBound };
}

/**
 * Validates declared enrollment year against declared semester.
 * Tolerates academic repeats/backlogs within the maximum course duration cap.
 * 
 * @param {number} enrollmentYear 
 * @param {number} semester 
 * @param {number} [currentYear] - Defaults to system's current year
 * @returns {{ isValid: boolean, message?: string }}
 */
function validateEnrollmentYear(enrollmentYear, semester, currentYear = new Date().getFullYear()) {
  const { lowerBound, upperBound } = getValidEnrollmentYearRange(semester, currentYear);

  if (enrollmentYear > upperBound) {
    const minYearsRequired = Math.floor((semester - 1) * COURSE_DURATION_CONFIG.semesterDurationYears);
    return {
      isValid: false,
      message: `Enrollment year is too recent for Semester ${semester}. Minimum required time elapsed is ${minYearsRequired} years.`
    };
  }

  if (enrollmentYear < lowerBound) {
    return {
      isValid: false,
      message: `Enrollment year exceeds the maximum permissible course duration of ${COURSE_DURATION_CONFIG.maxPermissibleYears} years. For Semester ${semester}, you must have enrolled in ${lowerBound} or later.`
    };
  }

  return { isValid: true };
}

module.exports = {
  COURSE_DURATION_CONFIG,
  getValidEnrollmentYearRange,
  validateEnrollmentYear
};
