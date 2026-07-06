/**
 * Find a student by ID across MBBS, BAMS, and BHMS degree arrays in mockStudents.
 * Returns the student object or null if not found.
 */
export function findStudentById(mockStudents, id) {
  if (!mockStudents || !id) return null;

  const degrees = ['mbbs', 'bams', 'bhms'];
  for (const degree of degrees) {
    const list = mockStudents[degree];
    if (Array.isArray(list)) {
      const student = list.find((s) => s.id === id);
      if (student) {
        return student;
      }
    }
  }

  return null;
}

/**
 * Returns initials of a name (e.g. "Dr. Student MBBS 1" -> "DS").
 */
export function getInitials(name) {
  if (!name) return '';
  // Remove "Dr." prefix for cleaner initials
  const cleanName = name.replace(/^Dr\.\s+/i, '');
  const parts = cleanName.trim().split(/\s+/);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
}
