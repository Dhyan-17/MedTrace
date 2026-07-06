import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/ui/Toast';
import { mockStudents } from '../mock/mockStudents';
import DegreeTabs from '../components/ui/DegreeTabs';
import FilterBar from '../components/ui/FilterBar';
import SearchInput from '../components/ui/SearchInput';
import Dropdown from '../components/ui/Dropdown';
import MiniMetric from '../components/ui/MiniMetric';
import DataTable from '../components/ui/DataTable';
import Pagination from '../components/ui/Pagination';
import Badge from '../components/ui/Badge';
import ActionsMenu from '../components/ui/ActionsMenu';
import Modal from '../components/ui/Modal';
import AddStudentModal from '../components/students/AddStudentModal';
import { formatDate } from '../utils/formatDate';
import { SlidersHorizontal, Eye, Pencil, Trash2, Upload, AlertCircle } from 'lucide-react';

const SEMESTER_OPTIONS = [
  { value: 'all', label: 'All Semesters' },
  { value: '7', label: 'Sem 7' },
  { value: '8', label: 'Sem 8' },
  { value: '9', label: 'Sem 9' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'cooldown', label: 'On Cooldown' },
  { value: 'inactive', label: 'Inactive' },
];

const COOLDOWN_OPTIONS = [
  { value: 'all', label: 'All Cooldowns' },
  { value: 'in-cooldown', label: 'In Cooldown' },
  { value: 'eligible', label: 'Cooldown Passed' },
  { value: 'not-applicable', label: 'Not Applicable' },
];

export default function Students() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeDegree, setActiveDegree] = useState('mbbs');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cooldownFilter, setCooldownFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);

  // Reset page & filters when switching degrees
  const handleDegreeChange = (degree) => {
    setActiveDegree(degree);
    setSemesterFilter('all');
    setStatusFilter('all');
    setCooldownFilter('all');
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Reset page when dropdown filters or search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [semesterFilter, statusFilter, cooldownFilter, searchTerm]);

  // Compute Cohort metrics for active degree (unfiltered)
  const summary = useMemo(() => {
    const list = mockStudents[activeDegree] || [];
    const total = list.length;
    const active = list.filter((s) => s.status === 'active').length;
    const sem7 = list.filter((s) => s.currentSemester === 7).length;
    const sem8 = list.filter((s) => s.currentSemester === 8).length;
    const sem9 = list.filter((s) => s.currentSemester === 9).length;
    const cooldown = list.filter((s) => s.status === 'cooldown').length;
    const inactive = list.filter((s) => s.status === 'inactive').length;
    const activePct = total > 0 ? ((active / total) * 100).toFixed(1) : '0.0';

    return { total, active, sem7, sem8, sem9, cooldown, inactive, activePct };
  }, [activeDegree]);

  // Derived filtered students list
  const filteredStudents = useMemo(() => {
    let rows = mockStudents[activeDegree] || [];

    if (semesterFilter !== 'all') {
      rows = rows.filter((s) => String(s.currentSemester) === semesterFilter);
    }

    if (statusFilter !== 'all') {
      rows = rows.filter((s) => s.status === statusFilter);
    }

    if (cooldownFilter !== 'all') {
      rows = rows.filter((s) => {
        if (cooldownFilter === 'in-cooldown') return s.status === 'cooldown';
        if (cooldownFilter === 'eligible') {
          const passedAttempt = s.examAttempts?.find((a) => a.passed);
          if (passedAttempt) {
            const now = new Date();
            const ends = new Date(passedAttempt.cooldownEndsAt);
            return ends < now && s.status !== 'active';
          }
          return false;
        }
        if (cooldownFilter === 'not-applicable') {
          return s.currentSemester === 7;
        }
        return true;
      });
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      rows = rows.filter((s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    }

    return rows;
  }, [activeDegree, semesterFilter, statusFilter, cooldownFilter, searchTerm]);

  // Pagination bounds
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const paginatedRows = useMemo(() => {
    return filteredStudents.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredStudents, currentPage, pageSize]);

  // Status mapping colors helper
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

  // Row Action kebab options
  const getStudentRowActions = (row) => [
    {
      label: 'View Details',
      icon: Eye,
      onClick: () => navigate(`/students/${row.id}`),
    },
    {
      label: 'Edit Profile',
      icon: Pencil,
      onClick: () => showToast('Edit profile coming soon'),
    },
    {
      label: 'Deactivate',
      icon: Trash2,
      onClick: () => showToast(`Deactivated Dr. ${row.name}`, 'error'),
      tone: 'danger',
    },
  ];

  // Columns specification
  const STUDENT_COLUMNS = [
    {
      key: 'id',
      label: 'Student ID',
      width: '15%',
      render: (row) => <span className="mono text-xs">{row.id}</span>,
    },
    {
      key: 'name',
      label: 'Name',
      width: '25%',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-ink leading-tight">{row.name}</span>
          <span className="text-[10px] text-text-muted mt-0.5">{row.email}</span>
        </div>
      ),
    },
    {
      key: 'currentSemester',
      label: 'Semester',
      width: '12%',
      render: (row) => <span>Sem {row.currentSemester}</span>,
    },
    {
      key: 'degree',
      label: 'Degree',
      width: '12%',
      render: (row) => <Badge label={row.degree.toUpperCase()} tone={row.degree} />,
    },
    {
      key: 'status',
      label: 'Status',
      width: '15%',
      render: (row) => (
        <Badge label={statusLabel(row.status)} tone={statusToBadgeTone(row.status)} />
      ),
    },
    {
      key: 'cooldownEndDate',
      label: 'Cooldown End',
      width: '13%',
      render: (row) => <span>{formatDate(row.cooldownEndDate)}</span>,
    },
    {
      key: 'caseLogsCount',
      label: 'Case Logs',
      width: '8%',
      align: 'right',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-medium text-ink">Students</h1>
          <p className="text-sm text-text-secondary mt-1">Manage and monitor students across all degrees.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setImportOpen(true)}
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-ink hover:bg-paper transition-colors"
          >
            Import
          </button>
          <button
            onClick={() => setAddStudentOpen(true)}
            className="rounded-md bg-ink px-3 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors"
          >
            + Add Student
          </button>
        </div>
      </div>

      {/* Main Single Card Panel */}
      <div className="bg-surface border border-border rounded-xl flex flex-col">
        {/* Degree Tabs */}
        <div className="border-b border-border px-4 pt-4">
          <DegreeTabs activeDegree={activeDegree} onChange={handleDegreeChange} />
        </div>

        {/* Filter Bar */}
        <div className="px-4 py-3 border-b border-border">
          <FilterBar
            searchInput={
              <SearchInput
                placeholder="Search by name, email or ID..."
                value={searchTerm}
                onChange={setSearchTerm}
              />
            }
          >
            <Dropdown
              label="All Semesters"
              options={SEMESTER_OPTIONS}
              value={semesterFilter}
              onChange={setSemesterFilter}
            />
            <Dropdown
              label="All Status"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={setStatusFilter}
            />
            <Dropdown
              label="All Cooldowns"
              options={COOLDOWN_OPTIONS}
              value={cooldownFilter}
              onChange={setCooldownFilter}
            />
            <button
              onClick={() => setAdvancedFiltersOpen(true)}
              className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-medium text-text-secondary hover:bg-paper transition-colors"
            >
              <SlidersHorizontal size={12} /> Filters
            </button>
          </FilterBar>
        </div>

        {/* Summary Cohort Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 px-4 py-3 border-b border-border bg-paper/10">
          <MiniMetric label="Total Students" value={summary.total} />
          <MiniMetric label="Active" value={summary.active} sublabel={`${summary.activePct}%`} />
          <MiniMetric label="Sem 7" value={summary.sem7} />
          <MiniMetric label="Sem 8" value={summary.sem8} />
          <MiniMetric label="Sem 9" value={summary.sem9} />
          <MiniMetric label="On Cooldown" value={summary.cooldown} tone="warning" />
          <MiniMetric label="Inactive" value={summary.inactive} tone="neutral" />
        </div>

        {/* Data Table */}
        <div className="p-4">
          <DataTable
            columns={STUDENT_COLUMNS}
            rows={paginatedRows}
            onRowClick={(row) => navigate(`/students/${row.id}`)}
            rowActions={(row) => (
              <ActionsMenu actions={getStudentRowActions(row)} />
            )}
            emptyMessage="No students match your active filters."
          />

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredStudents.length}
            pageSize={pageSize}
          />
        </div>
      </div>

      {/* Add Student Modal */}
      <AddStudentModal
        isOpen={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        defaultDegree={activeDegree}
      />

      {/* CSV Import Modal stub */}
      <Modal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Students"
        footer={
          <>
            <button onClick={() => setImportOpen(false)} className="btn-secondary py-2">
              Cancel
            </button>
            <button disabled className="btn-primary py-2 opacity-50 cursor-not-allowed">
              Upload
            </button>
          </>
        }
      >
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-8 bg-paper/20">
          <Upload size={32} className="text-text-muted mb-3" />
          <p className="text-sm font-medium text-ink">Upload student roster file</p>
          <p className="text-xs text-text-secondary mt-1">CSV format recommended</p>
          <p className="text-[10px] text-warning mt-4 flex items-center gap-1">
            <AlertCircle size={10} /> CSV import coming soon
          </p>
        </div>
      </Modal>

      {/* Advanced Filters Modal stub */}
      <Modal
        isOpen={advancedFiltersOpen}
        onClose={() => setAdvancedFiltersOpen(false)}
        title="Advanced Filters"
        footer={
          <button onClick={() => setAdvancedFiltersOpen(false)} className="btn-primary py-2">
            Done
          </button>
        }
      >
        <div className="text-center py-6">
          <SlidersHorizontal size={28} className="text-text-muted mx-auto mb-2" />
          <p className="text-sm font-medium text-ink">More filter options coming soon</p>
          <p className="text-xs text-text-secondary mt-1">Cohort-specific indicators are already available in the dropdown filters bar.</p>
        </div>
      </Modal>
    </div>
  );
}
