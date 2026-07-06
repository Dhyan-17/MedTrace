export function getDashboardTotals(mockStudents) {
  const all = [...mockStudents.mbbs, ...mockStudents.bams, ...mockStudents.bhms];
  const totalStudents = all.length;
  const activeStudents = all.filter(s => s.status === 'active').length;
  const totalCaseLogs = all.reduce((sum, s) => sum + s.caseLogsCount, 0);
  return { totalStudents, activeStudents, totalCaseLogs };
}

export function getDegreeSummary(mockStudents, degree) {
  const list = mockStudents[degree] || [];
  const studentsCount = list.length;
  const activeCount = list.filter(s => s.status === 'active').length;
  const caseLogsCount = list.reduce((sum, s) => sum + s.caseLogsCount, 0);
  return { studentsCount, activeCount, caseLogsCount };
}

export function getNewSignupsThisWeek(mockStudents, referenceDate = new Date('2026-07-06')) {
  const all = [...mockStudents.mbbs, ...mockStudents.bams, ...mockStudents.bhms];
  const oneWeekAgo = new Date(referenceDate);
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  return all.filter(s => new Date(s.enrollmentDate) >= oneWeekAgo).length;
}
