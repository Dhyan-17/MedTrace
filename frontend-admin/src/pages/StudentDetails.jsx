import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Mail, Phone, BookOpen, FileText, ArrowLeft, Clock, Activity, History, Award, AlertCircle } from 'lucide-react';
import Breadcrumb from '../components/ui/Breadcrumb';
import Badge from '../components/ui/Badge';
import ProgressStepper from '../components/ui/ProgressStepper';
import EmptyState from '../components/ui/EmptyState';
import DataTable from '../components/ui/DataTable';
import ProfileStat from '../components/ui/ProfileStat';
import InfoRow from '../components/ui/InfoRow';
import TabList from '../components/ui/TabList';
import { mockStudents } from '../mock/mockStudents';
import { findStudentById, getInitials } from '../utils/studentUtils';
import { formatDate } from '../utils/formatDate';

export default function StudentDetails() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');

  const student = findStudentById(mockStudents, studentId);

  if (!student) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <Breadcrumb items={[{ label: 'Students', path: '/students' }, { label: 'Not Found', path: null }]} />
          <button
            className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-text-secondary hover:bg-paper"
            onClick={() => navigate('/students')}
          >
            <ArrowLeft size={14} /> Back to List
          </button>
        </div>
        <EmptyState
          icon={AlertCircle}
          title="Student not found"
          description={`We couldn't find any student with the ID "${studentId}". Please verify the URL or try searching again.`}
        />
      </div>
    );
  }

  const statusToBadgeTone = (status) => {
    if (status === 'active') return 'success';
    if (status === 'cooldown') return 'warning';
    return 'neutral';
  };

  const statusLabel = (status) => {
    if (status === 'active') return 'Active';
    if (status === 'cooldown') return 'On Cooldown';
    return 'Inactive';
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4">
        <Breadcrumb items={[{ label: 'Students', path: '/students' }, { label: student.id, path: null }]} />
        <button
          className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-text-secondary hover:bg-paper transition-colors"
          onClick={() => navigate('/students')}
        >
          <ArrowLeft size={14} /> Back to List
        </button>
      </div>

      <h1 className="text-xl font-medium text-ink mb-4">Student Details</h1>

      {/* Main Two-Column Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* Profile Card (Left Column, Sticky) */}
        <div className="w-full lg:w-72 flex-shrink-0 lg:sticky lg:top-4 bg-surface border border-border rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full bg-${student.degree}-bg text-${student.degree} flex items-center justify-center font-bold text-lg`}>
              {getInitials(student.name)}
            </div>
            <div>
              <p className="font-semibold text-sm text-ink">{student.name}</p>
              <Badge tone={student.degree} label={student.degree.toUpperCase()} />
            </div>
          </div>

          <div className="text-xs space-y-2 text-text-secondary pt-1">
            <p className="font-mono bg-paper/50 px-2 py-1 rounded text-text-muted border border-border/55">{student.id}</p>
            <p className="flex items-center gap-2 pl-1"><Mail size={14} className="text-text-muted" /> {student.email}</p>
            <p className="flex items-center gap-2 pl-1"><Phone size={14} className="text-text-muted" /> {student.phone}</p>
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <ProfileStat label="Current Semester" value={`Sem ${student.currentSemester}`} />
            <ProfileStat label="Enrollment Date" value={formatDate(student.enrollmentDate)} />
            <ProfileStat label="Status" value={<Badge tone={statusToBadgeTone(student.status)} label={statusLabel(student.status)} />} />
            <ProfileStat label="Cooldown End Date" value={student.cooldownEndDate ? formatDate(student.cooldownEndDate) : '—'} />
            <ProfileStat label="Total Case Logs" value={student.caseLogsCount} />
            <ProfileStat label="Attendance (Last 30 Days)" value={`${student.attendanceLast30Days}%`} />
          </div>
        </div>

        {/* Content Area (Right Column) */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          
          {/* Tabs Navigation */}
          <div className="border-b border-border">
            <TabList
              tabs={['Overview', 'Case Logs', 'Unlock History', 'Exam Attempts', 'Activity Log']}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>

          {/* Tab Content Panels */}
          <div className="pt-2">
            {activeTab === 'Overview' && <OverviewTab student={student} />}
            {activeTab === 'Case Logs' && <CaseLogsTab student={student} />}
            {activeTab === 'Unlock History' && <UnlockHistoryTab student={student} />}
            {activeTab === 'Exam Attempts' && <ExamAttemptsTab student={student} />}
            {activeTab === 'Activity Log' && <ActivityLogTab student={student} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   Overview Tab Component
   ============================================================================ */
function OverviewTab({ student }) {
  function buildStepperSteps(student) {
    return [
      { label: 'Sem 7', sublabel: 'Practice Mode', status: student.currentSemester > 7 ? 'completed' : student.currentSemester === 7 ? 'current' : 'locked' },
      { label: 'Sem 8', sublabel: 'Real Case Log', status: student.currentSemester > 8 ? 'completed' : student.currentSemester === 8 ? 'current' : 'locked' },
      { label: 'Sem 9', sublabel: 'Exam + Cooldown', status: student.currentSemester === 9 ? 'current' : 'locked' },
    ];
  }

  const latestAttempt = student.examAttempts && student.examAttempts.length > 0
    ? [...student.examAttempts].sort((a, b) => new Date(b.attemptDate) - new Date(a.attemptDate))[0]
    : null;

  const showCooldownInfo = student.status === 'cooldown' || (student.examAttempts && student.examAttempts.length > 0);

  return (
    <div className="space-y-4">
      {/* Progress Stepper Card */}
      <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
        <p className="text-sm font-semibold text-ink mb-2">Semester Progress</p>
        <ProgressStepper steps={buildStepperSteps(student)} />
      </div>

      {/* Grid for details cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Cooldown Information Panel */}
        <div className="bg-surface border border-border rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-ink mb-4 flex items-center gap-2">
              <Clock size={16} className="text-warning" /> Cooldown Information
            </p>
            {showCooldownInfo ? (
              <div className="space-y-1 divide-y divide-border/40">
                <InfoRow label="Reason" value={latestAttempt && !latestAttempt.passed ? 'Exam Failed' : 'Exam Pending'} />
                <InfoRow label="Cooldown Started On" value={latestAttempt ? formatDate(latestAttempt.attemptDate) : '—'} />
                <InfoRow label="Cooldown Ends On" value={student.cooldownEndDate ? formatDate(student.cooldownEndDate) : '—'} />
                <InfoRow label="Exam Eligible From" value={student.cooldownEndDate ? formatDate(student.cooldownEndDate) : '—'} />
              </div>
            ) : (
              <div className="py-6">
                <EmptyState
                  icon={Clock}
                  title="No cooldown history"
                  description="This student has no active or past cooldown records."
                />
              </div>
            )}
          </div>
        </div>

        {/* Case Logs Summary Panel */}
        <div className="bg-surface border border-border rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-ink mb-4 flex items-center gap-2">
              <BookOpen size={16} className="text-violet" /> Case Logs Summary
            </p>
            <div className="space-y-1 divide-y divide-border/40">
              <InfoRow icon={BookOpen} label="Practice Mode (Sem 7)" value={student.practiceLogsCount} valueTone="violet" />
              <InfoRow icon={FileText} label="Real Case Log (Sem 8)" value={student.realLogsCount} valueTone="teal" />
              <div className="pt-3 mt-2 border-t border-border">
                <InfoRow label="Total Case Logs" value={student.caseLogsCount} bold />
              </div>
            </div>
          </div>
        </div>

        {/* Resources Accessed Panel */}
        <div className="bg-surface border border-border rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-ink mb-4 flex items-center gap-2">
              <Award size={16} className="text-teal" /> Resources Accessed
            </p>
            <div className="space-y-1 divide-y divide-border/40">
              <InfoRow label="Books Accessed" value={student.booksAccessed} />
              <InfoRow label="Total Downloads" value={student.totalDownloads} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Notice Banner */}
      {student.currentSemester === 8 && (
        <div className="bg-paper border border-border rounded-xl px-4 py-3 text-sm text-text-secondary flex items-start gap-2.5 shadow-sm">
          <AlertCircle size={16} className="text-text-muted mt-0.5 shrink-0" />
          <span>Student must pass the exam and cooldown must complete to unlock Sem 9.</span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   Case Logs Tab Component
   ============================================================================ */
function CaseLogsTab({ student }) {
  const columns = [
    {
      key: 'dateSubmitted',
      label: 'Date Submitted',
      width: '25%',
      render: (row) => formatDate(row.dateSubmitted),
    },
    {
      key: 'semester',
      label: 'Semester Mode',
      width: '25%',
      render: (row) => (
        <Badge
          label={row.semester === 7 ? 'Practice (Sem 7)' : 'Real (Sem 8)'}
          tone={row.caseMode === 'practice' ? 'violet' : 'teal'}
        />
      ),
    },
    {
      key: 'title',
      label: 'Case Title / Summary',
      width: '35%',
    },
    {
      key: 'status',
      label: 'Status',
      width: '15%',
      render: (row) => (
        <Badge
          label={row.status}
          tone={row.status === 'Reviewed' ? 'success' : 'neutral'}
        />
      ),
    },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
      <DataTable
        columns={columns}
        rows={student.caseLogEntries || []}
        emptyMessage="No case logs recorded yet for this student."
      />
    </div>
  );
}

/* ============================================================================
   Unlock History Tab Component
   ============================================================================ */
function UnlockHistoryTab({ student }) {
  const columns = [
    {
      key: 'from',
      label: 'From Semester',
      width: '20%',
      render: (row) => `Semester ${row.from}`,
    },
    {
      key: 'to',
      label: 'To Semester',
      width: '20%',
      render: (row) => `Semester ${row.to}`,
    },
    {
      key: 'unlockedOn',
      label: 'Unlocked On',
      width: '30%',
      render: (row) => formatDate(row.unlockedOn),
    },
    {
      key: 'type',
      label: 'Unlock Type',
      width: '30%',
      render: (row) => (
        <Badge
          label={row.type === 'auto' ? 'Auto Unlock' : 'Exam Gated'}
          tone={row.type === 'auto' ? 'success' : 'violet'}
        />
      ),
    },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
      <DataTable
        columns={columns}
        rows={student.unlockHistory || []}
        emptyMessage="No semester unlock history recorded yet."
      />
    </div>
  );
}

/* ============================================================================
   Exam Attempts Tab Component
   ============================================================================ */
function ExamAttemptsTab({ student }) {
  const columns = [
    {
      key: 'semester',
      label: 'Semester',
      width: '20%',
      render: (row) => `Semester ${row.semester}`,
    },
    {
      key: 'attemptDate',
      label: 'Attempt Date',
      width: '30%',
      render: (row) => formatDate(row.attemptDate),
    },
    {
      key: 'passed',
      label: 'Result',
      width: '25%',
      render: (row) => (
        <Badge
          label={row.passed ? 'Passed' : 'Failed'}
          tone={row.passed ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'cooldownEndsAt',
      label: 'Cooldown Ends',
      width: '25%',
      render: (row) => row.cooldownEndsAt ? formatDate(row.cooldownEndsAt) : '—',
    },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
      <DataTable
        columns={columns}
        rows={student.examAttempts || []}
        emptyMessage="No exam attempts recorded."
      />
    </div>
  );
}

/* ============================================================================
   Activity Log Tab Component
   ============================================================================ */
function ActivityLogTab({ student }) {
  const columns = [
    {
      key: 'action',
      label: 'Action',
      width: '70%',
    },
    {
      key: 'date',
      label: 'Date',
      width: '30%',
      render: (row) => formatDate(row.date),
    },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
      <DataTable
        columns={columns}
        rows={student.activityLog || []}
        emptyMessage="No activity logs recorded."
      />
    </div>
  );
}
