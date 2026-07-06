// shared/constants/degrees.js
const DEGREES = Object.freeze({
  MBBS: 'mbbs',
  BAMS: 'bams',
  BHMS: 'bhms',
});

const DEGREE_LABELS = {
  mbbs: 'MBBS',
  bams: 'BAMS',
  bhms: 'BHMS',
};

const VALID_DEGREES = Object.values(DEGREES); // ['mbbs', 'bams', 'bhms']

const VALID_SEMESTERS = [7, 8, 9]; // uniform across all degrees

const MBBS_CATEGORIES = ['Medicine', 'Surgery', 'Pediatrics', 'ENT', 'OBG', 'Orthopedics', 'Radiology', 'Psychiatry', 'Other'];
const BAMS_CATEGORIES = ['Kayachikitsa', 'Shalya Tantra', 'Shalakya Tantra', 'Panchakarma', 'Prasuti & Stri Roga', 'Kaumarbhritya', 'Swasthavritta', 'Other'];
const BHMS_CATEGORIES = ['Organon of Medicine', 'Materia Medica', 'Repertory', 'Practice of Medicine', 'Surgery', 'Obstetrics & Gynecology', 'Community Medicine', 'Other'];

const ALL_VALID_CATEGORIES = Array.from(new Set([
  ...MBBS_CATEGORIES,
  ...BAMS_CATEGORIES,
  ...BHMS_CATEGORIES
]));

module.exports = {
  DEGREES,
  DEGREE_LABELS,
  VALID_DEGREES,
  VALID_SEMESTERS,
  MBBS_CATEGORIES,
  BAMS_CATEGORIES,
  BHMS_CATEGORIES,
  ALL_VALID_CATEGORIES,
};
