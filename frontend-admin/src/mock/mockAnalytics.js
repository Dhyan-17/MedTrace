export const caseLogsByType = [
  { name: 'Real Case Log (Sem 8 & 9)', value: 3290, colorToken: 'teal' },
  { name: 'Practice Mode (Sem 7)', value: 2142, colorToken: 'violet' },
];

export const studentsBySemesterDegree = [
  { semester: 'Sem 7', mbbs: 210, bams: 140, bhms: 95 },
  { semester: 'Sem 8', mbbs: 220, bams: 118, bhms: 88 },
  { semester: 'Sem 9', mbbs: 212, bams: 98, bhms: 67 },
];

export const caseLogsTrend = [
  { date: 'May 28', practice: 180, real: 240 },
  { date: 'May 29', practice: 190, real: 250 },
  { date: 'May 30', practice: 175, real: 260 },
  { date: 'May 31', practice: 200, real: 255 },
  { date: 'Jun 1', practice: 210, real: 270 },
  { date: 'Jun 2', practice: 205, real: 265 },
  { date: 'Jun 3', practice: 220, real: 280 },
  { date: 'Jun 4', practice: 215, real: 290 },
];

export const unlocksCompleted = 342;
export const avgCaseLogsPerStudent = 4.36;

export const unlockSummary = {
  totalThisWeek: 342,
  weeklyIncrease: 27,
  sem7to8Count: 180,
  sem8to9Count: 162,
};

export const mockRecentUnlocks = [
  { studentId: 'MBBS-2023-0001', name: 'Dr. Arjun Sharma', degree: 'mbbs', fromSemester: 7, toSemester: 8, unlockedOn: '2026-06-01', type: 'auto' },
  { studentId: 'BAMS-2023-0003', name: 'Dr. Meera Joshi', degree: 'bams', fromSemester: 8, toSemester: 9, unlockedOn: '2026-05-31', type: 'exam-gated' },
  { studentId: 'BHMS-2023-0002', name: 'Dr. Vivek Kumar', degree: 'bhms', fromSemester: 7, toSemester: 8, unlockedOn: '2026-05-30', type: 'auto' },
  { studentId: 'MBBS-2023-0010', name: 'Dr. Priya Patel', degree: 'mbbs', fromSemester: 8, toSemester: 9, unlockedOn: '2026-05-28', type: 'exam-gated' },
  { studentId: 'BAMS-2023-0006', name: 'Dr. Rajesh Mishra', degree: 'bams', fromSemester: 7, toSemester: 8, unlockedOn: '2026-05-27', type: 'auto' },
  { studentId: 'BHMS-2023-0005', name: 'Dr. Anjali Rao', degree: 'bhms', fromSemester: 8, toSemester: 9, unlockedOn: '2026-05-26', type: 'exam-gated' },
  { studentId: 'MBBS-2023-0012', name: 'Dr. Sanjay Sen', degree: 'mbbs', fromSemester: 7, toSemester: 8, unlockedOn: '2026-05-25', type: 'auto' },
  { studentId: 'BAMS-2023-0015', name: 'Dr. Sunita Deshmukh', degree: 'bams', fromSemester: 8, toSemester: 9, unlockedOn: '2026-05-24', type: 'exam-gated' },
];

export const caseLogsThisWeek = 320;

export const caseLogsOverTimeDetailed = [
  { date: 'May 28', practice: 180, real: 240, pending: 12 },
  { date: 'May 29', practice: 190, real: 250, pending: 15 },
  { date: 'May 30', practice: 175, real: 260, pending: 9 },
  { date: 'May 31', practice: 200, real: 255, pending: 18 },
  { date: 'Jun 1', practice: 210, real: 270, pending: 14 },
  { date: 'Jun 2', practice: 205, real: 265, pending: 11 },
  { date: 'Jun 3', practice: 220, real: 280, pending: 17 },
  { date: 'Jun 4', practice: 215, real: 290, pending: 8 },
];

export const caseLogsByStatus = [
  { name: 'Reviewed', value: 4890, colorToken: 'success' },
  { name: 'Pending Review', value: 470, colorToken: 'warning' },
  { name: 'Flagged', value: 72, colorToken: 'neutral' },
];

export const activeStudentsTrend = [
  { date: 'May 28', active: 890 },
  { date: 'May 29', active: 905 },
  { date: 'May 30', active: 875 },
  { date: 'May 31', active: 920 },
  { date: 'Jun 1', active: 940 },
  { date: 'Jun 2', active: 915 },
  { date: 'Jun 3', active: 960 },
  { date: 'Jun 4', active: 987 },
];


