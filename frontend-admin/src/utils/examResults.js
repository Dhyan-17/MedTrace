/**
 * Utility to flatten and merge exam attempts across MBBS, BAMS, and BHMS student lists.
 */
export function flattenExamResults(mockStudents) {
  if (!mockStudents) return [];
  
  const all = [
    ...(mockStudents.mbbs || []),
    ...(mockStudents.bams || []),
    ...(mockStudents.bhms || []),
  ];

  return all.flatMap((student) =>
    (student.examAttempts || []).map((attempt) => ({
      studentId: student.id,
      name: student.name,
      degree: student.degree,
      attemptDate: attempt.attemptDate,
      passed: attempt.passed,
      // Follow the prompt specification mapping:
      cooldownEndsAt: attempt.passed ? attempt.cooldownEndsAt : null,
    }))
  );
}
