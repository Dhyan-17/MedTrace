import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, FileCheck, AlertTriangle, Search } from 'lucide-react';
import TabList from '../components/ui/TabList';
import Badge from '../components/ui/Badge';
import DataTable from '../components/ui/DataTable';
import InfoRow from '../components/ui/InfoRow';
import DegreeTabs from '../components/ui/DegreeTabs';
import SearchInput from '../components/ui/SearchInput';
import Modal from '../components/ui/Modal';
import UnlockRuleCard from '../components/semester/UnlockRuleCard';
import { mockStudents } from '../mock/mockStudents';
import { unlockSummary, mockRecentUnlocks } from '../mock/mockAnalytics';
import { flattenExamResults } from '../utils/examResults';
import { formatDate } from '../utils/formatDate';
import { useToast } from '../components/ui/Toast';

export default function SemesterUnlock() {
  const [activeTab, setActiveTab] = useState('Unlock Rules');
  const [studentsList, setStudentsList] = useState(mockStudents);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-xl font-medium text-ink">Semester</h1>
        <p className="text-sm text-text-secondary mt-1">
          Configure unlock rules, cooldown periods and monitor unlock status.
        </p>
      </div>

      {/* Underline Tabs */}
      <div className="border-b border-border mb-4">
        <TabList
          tabs={['Unlock Rules', 'Cooldown Management', 'Exam Results']}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'Unlock Rules' && (
          <UnlockRulesTab studentsList={studentsList} />
        )}
        {activeTab === 'Cooldown Management' && (
          <CooldownManagementTab studentsList={studentsList} setStudentsList={setStudentsList} />
        )}
        {activeTab === 'Exam Results' && (
          <ExamResultsTab studentsList={studentsList} />
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   Unlock Rules Tab Component
   ============================================================================ */
function UnlockRulesTab({ studentsList }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [rule1Active, setRule1Active] = useState(true);
  const [rule2Active, setRule2Active] = useState(true);

  const handleToggleRule1 = (checked) => {
    setRule1Active(checked);
    showToast('Sem 7 → Sem 8 unlock rule updated');
  };

  const handleToggleRule2 = (checked) => {
    setRule2Active(checked);
    showToast('Sem 8 → Sem 9 unlock rule updated');
  };

  const RECENT_UNLOCKS_COLUMNS = [
    {
      key: 'studentId',
      label: 'Student ID',
      width: '15%',
      render: (row) => <span className="mono text-xs">{row.studentId}</span>,
    },
    {
      key: 'name',
      label: 'Name',
      width: '20%',
      render: (row) => <span className="font-medium text-ink">{row.name}</span>,
    },
    {
      key: 'degree',
      label: 'Degree',
      width: '12%',
      render: (row) => <Badge tone={row.degree} label={row.degree.toUpperCase()} />,
    },
    {
      key: 'fromSemester',
      label: 'From Sem',
      width: '12%',
      render: (row) => <span>Sem {row.fromSemester}</span>,
    },
    {
      key: 'toSemester',
      label: 'To Sem',
      width: '12%',
      render: (row) => <span>Sem {row.toSemester}</span>,
    },
    {
      key: 'unlockedOn',
      label: 'Unlocked On',
      width: '15%',
      render: (row) => <span>{formatDate(row.unlockedOn)}</span>,
    },
    {
      key: 'type',
      label: 'Unlock Type',
      width: '14%',
      render: (row) => (
        <Badge
          tone={row.type === 'auto' ? 'success' : 'warning'}
          label={row.type === 'auto' ? 'Auto' : 'Exam + Cooldown'}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* 2-Column Rules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <UnlockRuleCard
          fromSemester={7}
          toSemester={8}
          ruleType="auto"
          description="Automatically unlocks after 6 months of enrollment."
          cooldownLabel="None"
          isActive={rule1Active}
          onToggle={handleToggleRule1}
          scopeNote="Applies identically across MBBS, BAMS, and BHMS."
        />
        <UnlockRuleCard
          fromSemester={8}
          toSemester={9}
          ruleType="exam-gated"
          description="Unlocks after exam pass and cooldown period completion."
          cooldownLabel="15 Days"
          isActive={rule2Active}
          onToggle={handleToggleRule2}
          scopeNote="Applies identically across MBBS, BAMS, and BHMS."
        />
      </div>

      {/* Unlock Summary Panel */}
      <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
        <p className="text-sm font-semibold text-ink mb-1">Unlock Summary</p>
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="text-2xl font-bold text-ink">{unlockSummary.totalThisWeek}</p>
            <p className="text-xs text-text-secondary">Total Unlocked This Week</p>
          </div>
          <p className="text-xs text-success font-medium">↑ {unlockSummary.weeklyIncrease} this week</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border pt-4">
          <InfoRow label="Sem 7 → Sem 8 Unlocks" value={unlockSummary.sem7to8Count} />
          <InfoRow label="Sem 8 → Sem 9 Unlocks" value={unlockSummary.sem8to9Count} />
        </div>
      </div>

      {/* Recent Unlocks Table */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">Recent Unlocks</p>
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
          <DataTable
            columns={RECENT_UNLOCKS_COLUMNS}
            rows={mockRecentUnlocks}
            emptyMessage="No recent unlocks."
          />
        </div>
        <button
          onClick={() => navigate('/students')}
          className="text-sm text-text-secondary hover:text-ink font-medium inline-flex items-center gap-1 transition-colors mt-2"
        >
          View all unlock history <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   Cooldown Management Tab Component
   ============================================================================ */
function CooldownManagementTab({ studentsList, setStudentsList }) {
  const { showToast } = useToast();
  const [cooldownDegreeFilter, setCooldownDegreeFilter] = useState('mbbs');
  const [confirmUnlockStudent, setConfirmUnlockStudent] = useState(null);

  // Filter students in cooldown for the selected degree
  const cooldownStudents = useMemo(() => {
    const list = studentsList[cooldownDegreeFilter] || [];
    return list.filter((s) => s.status === 'cooldown');
  }, [studentsList, cooldownDegreeFilter]);

  // Days remaining calculation relative to fixed reference date '2026-07-04'
  const getDaysRemaining = (endDateStr) => {
    if (!endDateStr) return 0;
    const end = new Date(endDateStr);
    const now = new Date('2026-07-04');
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const handleForceUnlockSubmit = () => {
    if (!confirmUnlockStudent) return;
    const { id, name } = confirmUnlockStudent;

    setStudentsList((prev) => {
      const updated = { ...prev };
      for (const degree of ['mbbs', 'bams', 'bhms']) {
        updated[degree] = updated[degree].map((student) => {
          if (student.id === id) {
            const nextSem = student.currentSemester === 8 ? 9 : student.currentSemester;
            return {
              ...student,
              status: 'active',
              currentSemester: nextSem,
              cooldownEndDate: null,
            };
          }
          return student;
        });
      }
      return updated;
    });

    showToast(`${name} force-unlocked to Sem 9`);
    setConfirmUnlockStudent(null);
  };

  const getCooldownRowActions = (row) => [
    {
      label: 'Force Unlock Now',
      onClick: () => setConfirmUnlockStudent(row),
    },
  ];

  const COOLDOWN_COLUMNS = [
    {
      key: 'id',
      label: 'Student ID',
      width: '15%',
      render: (row) => <span className="mono text-xs">{row.id}</span>,
    },
    {
      key: 'name',
      label: 'Name',
      width: '20%',
      render: (row) => <span className="font-medium text-ink">{row.name}</span>,
    },
    {
      key: 'currentSemester',
      label: 'Semester',
      width: '10%',
      render: (row) => <span>Sem {row.currentSemester}</span>,
    },
    {
      key: 'cooldownStarted',
      label: 'Cooldown Started',
      width: '18%',
      render: (row) => {
        const latestAttempt = row.examAttempts && row.examAttempts.length > 0
          ? [...row.examAttempts].sort((a, b) => new Date(b.attemptDate) - new Date(a.attemptDate))[0]
          : null;
        return <span>{latestAttempt ? formatDate(latestAttempt.attemptDate) : '—'}</span>;
      },
    },
    {
      key: 'cooldownEndDate',
      label: 'Cooldown Ends',
      width: '18%',
      render: (row) => <span>{formatDate(row.cooldownEndDate)}</span>,
    },
    {
      key: 'daysRemaining',
      label: 'Days Remaining',
      width: '14%',
      render: (row) => (
        <span className="font-semibold text-warning">
          {getDaysRemaining(row.cooldownEndDate)} Days
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">Students in Cooldown</p>
        <DegreeTabs activeDegree={cooldownDegreeFilter} onChange={setCooldownDegreeFilter} />
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
        <DataTable
          columns={COOLDOWN_COLUMNS}
          rows={cooldownStudents}
          emptyMessage="No students currently in cooldown."
          rowActions={(row) => (
            <button
              onClick={() => setConfirmUnlockStudent(row)}
              className="text-xs font-semibold text-teal hover:underline"
            >
              Force Unlock
            </button>
          )}
        />
      </div>

      {/* Force Unlock Confirmation Modal */}
      <Modal
        isOpen={!!confirmUnlockStudent}
        onClose={() => setConfirmUnlockStudent(null)}
        title="Confirm Override Semester Unlock"
        footer={
          <>
            <button
              onClick={() => setConfirmUnlockStudent(null)}
              className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-paper hover:text-ink transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleForceUnlockSubmit}
              className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors"
            >
              Force Unlock
            </button>
          </>
        }
      >
        {confirmUnlockStudent && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-warning-bg rounded-lg border border-warning/20">
              <AlertTriangle className="text-warning shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-sm font-semibold text-warning">Administrative Override Action</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Force unlocking skips the remaining exam validation timers and grants immediate access to the next semester.
                </p>
              </div>
            </div>
            <p className="text-sm text-ink leading-relaxed">
              Are you sure you want to force unlock <strong>{confirmUnlockStudent.name}</strong> ({confirmUnlockStudent.id}) to <strong>Semester 9</strong>?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ============================================================================
   Exam Results Tab Component
   ============================================================================ */
function ExamResultsTab({ studentsList }) {
  const [examSearchTerm, setExamSearchTerm] = useState('');

  // Flatten attempts from the students list
  const examResults = useMemo(() => flattenExamResults(studentsList), [studentsList]);

  // Search filter
  const filteredExamResults = useMemo(() => {
    if (!examSearchTerm.trim()) return examResults;
    const query = examSearchTerm.trim().toLowerCase();
    return examResults.filter(
      (r) =>
        r.name.toLowerCase().includes(query) ||
        r.studentId.toLowerCase().includes(query)
    );
  }, [examResults, examSearchTerm]);

  const EXAM_RESULTS_COLUMNS = [
    {
      key: 'studentId',
      label: 'Student ID',
      width: '15%',
      render: (row) => <span className="mono text-xs">{row.studentId}</span>,
    },
    {
      key: 'name',
      label: 'Name',
      width: '25%',
      render: (row) => <span className="font-medium text-ink leading-tight">{row.name}</span>,
    },
    {
      key: 'degree',
      label: 'Degree',
      width: '15%',
      render: (row) => <Badge tone={row.degree} label={row.degree.toUpperCase()} />,
    },
    {
      key: 'attemptDate',
      label: 'Attempt Date',
      width: '18%',
      render: (row) => <span>{formatDate(row.attemptDate)}</span>,
    },
    {
      key: 'passed',
      label: 'Result',
      width: '12%',
      render: (row) => (
        <Badge
          tone={row.passed ? 'success' : 'neutral'}
          label={row.passed ? 'Passed' : 'Failed'}
        />
      ),
    },
    {
      key: 'cooldownEndsAt',
      label: 'Cooldown Ends',
      width: '15%',
      render: (row) => <span>{row.cooldownEndsAt ? formatDate(row.cooldownEndsAt) : '—'}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Title & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">Sem 8 Exam Results</p>
        <div className="w-full sm:w-64">
          <SearchInput
            placeholder="Search student or ID..."
            value={examSearchTerm}
            onChange={setExamSearchTerm}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
        <DataTable
          columns={EXAM_RESULTS_COLUMNS}
          rows={filteredExamResults}
          emptyMessage="No exam results match your search."
        />
      </div>
    </div>
  );
}
