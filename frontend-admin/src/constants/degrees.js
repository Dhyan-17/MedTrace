export const DEGREES = Object.freeze({
  MBBS: 'mbbs',
  BAMS: 'bams',
  BHMS: 'bhms',
});

export const DEGREE_LABELS = {
  mbbs: 'MBBS',
  bams: 'BAMS',
  bhms: 'BHMS',
};

export const VALID_DEGREES = Object.values(DEGREES); // ['mbbs', 'bams', 'bhms']

export const VALID_SEMESTERS = [7, 8, 9]; // uniform across all degrees
