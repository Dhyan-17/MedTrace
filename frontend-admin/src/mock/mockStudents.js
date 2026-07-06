export const mockStudents = {
  mbbs: Array.from({ length: 45 }, (_, idx) => {
    const idNum = String(idx + 1).padStart(4, '0');
    const status = idx % 8 === 0 ? 'cooldown' : idx % 12 === 0 ? 'inactive' : 'active';
    const sem = idx % 3 === 0 ? 7 : idx % 3 === 1 ? 8 : 9;
    const accessMode = sem === 7 ? 'practice' : 'real';

    const baseCount = idx * 3 + 2;
    const practiceLogsCount = sem === 7 ? baseCount : Math.floor(baseCount * 0.4);
    const realLogsCount = sem === 7 ? 0 : baseCount - practiceLogsCount;
    const caseLogsCount = practiceLogsCount + realLogsCount;

    return {
      id: `MBBS-2023-${idNum}`,
      name: `Dr. Student MBBS ${idx + 1}`,
      email: `mbbs.student${idx + 1}@example.com`,
      phone: `+91 98765 0${idNum}`,
      degree: 'mbbs',
      currentSemester: sem,
      enrolledSemester: 7,
      enrollmentDate: idx < 3 ? '2026-07-02' : '2023-06-10',
      status,
      cooldownEndDate: status === 'cooldown' ? '2026-07-20' : null,
      practiceLogsCount,
      realLogsCount,
      caseLogsCount,
      caseLogAccessMode: accessMode,
      attendanceLast30Days: 85 + (idx % 15),
      booksAccessed: (idx % 4) + 1,
      totalDownloads: (idx % 5) * 2 + 3,
      examAttempts: status === 'cooldown' ? [
        { semester: 8, attemptDate: '2026-06-20', passed: false, cooldownEndsAt: '2026-07-20' }
      ] : (sem > 7 ? [
        { semester: 8, attemptDate: '2026-05-21', passed: true, cooldownEndsAt: '2026-06-05' }
      ] : []),
      activityLog: [
        { action: `Logged ${sem === 7 ? 'practice' : 'real'} case for review`, date: '2026-06-15' },
        { action: 'Updated profile contact info', date: '2026-06-02' }
      ],
      unlockHistory: sem === 7 ? [] : (sem === 8 ? [
        { from: 7, to: 8, unlockedOn: '2026-01-10', type: 'auto' }
      ] : [
        { from: 7, to: 8, unlockedOn: '2026-01-10', type: 'auto' },
        { from: 8, to: 9, unlockedOn: '2026-05-25', type: 'exam-gated' }
      ]),
      caseLogEntries: (idx % 5 === 0) ? Array.from({ length: 6 }, (_, cIdx) => {
        const entrySem = sem === 7 ? 7 : (cIdx < 3 ? 7 : 8);
        return {
          id: `log-${idx}-${cIdx}`,
          dateSubmitted: `2026-05-${10 + cIdx}`,
          semester: entrySem,
          caseMode: entrySem === 7 ? 'practice' : 'real',
          title: `Case Study #${cIdx + 1}: ${entrySem === 7 ? 'Preliminary Observation' : 'Clinical Diagnosis'}`,
          status: cIdx % 2 === 0 ? 'Reviewed' : 'Pending'
        };
      }) : [],
    };
  }),

  bams: Array.from({ length: 30 }, (_, idx) => {
    const idNum = String(idx + 1).padStart(4, '0');
    const status = idx % 7 === 0 ? 'cooldown' : idx % 10 === 0 ? 'inactive' : 'active';
    const sem = idx % 3 === 0 ? 7 : idx % 3 === 1 ? 8 : 9;
    const accessMode = sem === 7 ? 'practice' : 'real';

    const baseCount = idx * 2 + 1;
    const practiceLogsCount = sem === 7 ? baseCount : Math.floor(baseCount * 0.4);
    const realLogsCount = sem === 7 ? 0 : baseCount - practiceLogsCount;
    const caseLogsCount = practiceLogsCount + realLogsCount;

    return {
      id: `BAMS-2023-${idNum}`,
      name: `Dr. Student BAMS ${idx + 1}`,
      email: `bams.student${idx + 1}@example.com`,
      phone: `+91 98766 0${idNum}`,
      degree: 'bams',
      currentSemester: sem,
      enrolledSemester: 7,
      enrollmentDate: idx < 2 ? '2026-07-03' : '2023-06-12',
      status,
      cooldownEndDate: status === 'cooldown' ? '2026-07-22' : null,
      practiceLogsCount,
      realLogsCount,
      caseLogsCount,
      caseLogAccessMode: accessMode,
      attendanceLast30Days: 80 + (idx % 18),
      booksAccessed: (idx % 3) + 1,
      totalDownloads: (idx % 4) * 2 + 1,
      examAttempts: status === 'cooldown' ? [
        { semester: 8, attemptDate: '2026-06-22', passed: false, cooldownEndsAt: '2026-07-22' }
      ] : (sem > 7 ? [
        { semester: 8, attemptDate: '2026-05-22', passed: true, cooldownEndsAt: '2026-06-06' }
      ] : []),
      activityLog: [
        { action: `Logged ${sem === 7 ? 'practice' : 'real'} case for review`, date: '2026-06-16' },
        { action: 'Updated profile contact info', date: '2026-06-03' }
      ],
      unlockHistory: sem === 7 ? [] : (sem === 8 ? [
        { from: 7, to: 8, unlockedOn: '2026-01-12', type: 'auto' }
      ] : [
        { from: 7, to: 8, unlockedOn: '2026-01-12', type: 'auto' },
        { from: 8, to: 9, unlockedOn: '2026-05-26', type: 'exam-gated' }
      ]),
      caseLogEntries: (idx % 5 === 0) ? Array.from({ length: 6 }, (_, cIdx) => {
        const entrySem = sem === 7 ? 7 : (cIdx < 3 ? 7 : 8);
        return {
          id: `log-${idx}-${cIdx}`,
          dateSubmitted: `2026-05-${12 + cIdx}`,
          semester: entrySem,
          caseMode: entrySem === 7 ? 'practice' : 'real',
          title: `Case Study #${cIdx + 1}: ${entrySem === 7 ? 'Preliminary Observation' : 'Clinical Diagnosis'}`,
          status: cIdx % 2 === 0 ? 'Reviewed' : 'Pending'
        };
      }) : [],
    };
  }),

  bhms: Array.from({ length: 25 }, (_, idx) => {
    const idNum = String(idx + 1).padStart(4, '0');
    const status = idx % 6 === 0 ? 'cooldown' : idx % 9 === 0 ? 'inactive' : 'active';
    const sem = idx % 3 === 0 ? 7 : idx % 3 === 1 ? 8 : 9;
    const accessMode = sem === 7 ? 'practice' : 'real';

    const baseCount = idx * 4;
    const practiceLogsCount = sem === 7 ? baseCount : Math.floor(baseCount * 0.4);
    const realLogsCount = sem === 7 ? 0 : baseCount - practiceLogsCount;
    const caseLogsCount = practiceLogsCount + realLogsCount;

    return {
      id: `BHMS-2023-${idNum}`,
      name: `Dr. Student BHMS ${idx + 1}`,
      email: `bhms.student${idx + 1}@example.com`,
      phone: `+91 98767 0${idNum}`,
      degree: 'bhms',
      currentSemester: sem,
      enrolledSemester: 7,
      enrollmentDate: idx < 1 ? '2026-07-04' : '2023-06-15',
      status,
      cooldownEndDate: status === 'cooldown' ? '2026-07-25' : null,
      practiceLogsCount,
      realLogsCount,
      caseLogsCount,
      caseLogAccessMode: accessMode,
      attendanceLast30Days: 82 + (idx % 16),
      booksAccessed: (idx % 2) + 1,
      totalDownloads: (idx % 3) * 3 + 1,
      examAttempts: status === 'cooldown' ? [
        { semester: 8, attemptDate: '2026-06-25', passed: false, cooldownEndsAt: '2026-07-25' }
      ] : (sem > 7 ? [
        { semester: 8, attemptDate: '2026-05-25', passed: true, cooldownEndsAt: '2026-06-10' }
      ] : []),
      activityLog: [
        { action: `Logged ${sem === 7 ? 'practice' : 'real'} case for review`, date: '2026-06-18' },
        { action: 'Updated profile contact info', date: '2026-06-04' }
      ],
      unlockHistory: sem === 7 ? [] : (sem === 8 ? [
        { from: 7, to: 8, unlockedOn: '2026-01-15', type: 'auto' }
      ] : [
        { from: 7, to: 8, unlockedOn: '2026-01-15', type: 'auto' },
        { from: 8, to: 9, unlockedOn: '2026-05-28', type: 'exam-gated' }
      ]),
      caseLogEntries: (idx % 5 === 0) ? Array.from({ length: 6 }, (_, cIdx) => {
        const entrySem = sem === 7 ? 7 : (cIdx < 3 ? 7 : 8);
        return {
          id: `log-${idx}-${cIdx}`,
          dateSubmitted: `2026-05-${15 + cIdx}`,
          semester: entrySem,
          caseMode: entrySem === 7 ? 'practice' : 'real',
          title: `Case Study #${cIdx + 1}: ${entrySem === 7 ? 'Preliminary Observation' : 'Clinical Diagnosis'}`,
          status: cIdx % 2 === 0 ? 'Reviewed' : 'Pending'
        };
      }) : [],
    };
  }),
};

