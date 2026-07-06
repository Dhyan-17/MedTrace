import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Eye, Edit2, Trash2, AlertTriangle, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import TabList from '../components/ui/TabList';
import SearchInput from '../components/ui/SearchInput';
import DataTable from '../components/ui/DataTable';
import Pagination from '../components/ui/Pagination';
import Badge from '../components/ui/Badge';
import ActionsMenu from '../components/ui/ActionsMenu';
import Modal from '../components/ui/Modal';
import AccessModeBanner from '../components/cases/AccessModeBanner';
import NewCaseModal from '../components/cases/NewCaseModal';
import { mockCases as initialCases } from '../mock/mockCases';
import { formatDate } from '../utils/formatDate';
import { statusToBadgeTone } from '../utils/statusHelpers';

const PAGE_SIZE = 10;

export default function Cases() {
  const { student } = useAuth();
  const { showToast } = useToast();

  // Local state for interactive mock list
  const [cases, setCases] = useState(initialCases);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal control states
  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [viewCase, setViewCase] = useState(null);
  const [editCase, setEditCase] = useState(null);
  const [deleteConfirmCase, setDeleteConfirmCase] = useState(null);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editSystem, setEditSystem] = useState('');

  // Reset pagination on search or tab change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  // Handle case creation
  const handleCreateCase = (newCase) => {
    setCases((prev) => [newCase, ...prev]);
    showToast('Case created successfully');
    console.log('Created new case log entry:', newCase);
  };

  // Open Edit Dialog
  const handleOpenEdit = (caseObj) => {
    setEditCase(caseObj);
    setEditTitle(caseObj.title);
    setEditSystem(caseObj.system);
  };

  // Save Edit Changes
  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editSystem) return;

    setCases((prev) =>
      prev.map((c) =>
        c.id === editCase.id
          ? {
              ...c,
              title: editTitle.trim(),
              system: editSystem,
              lastUpdated: new Date().toISOString().split('T')[0],
            }
          : c
      )
    );
    showToast('Case details updated');
    setEditCase(null);
  };

  // Handle Delete Confirmation
  const handleDeleteCase = () => {
    setCases((prev) => prev.filter((c) => c.id !== deleteConfirmCase.id));
    showToast('Case deleted');
    setDeleteConfirmCase(null);
  };

  // Filtering Logic
  const tabFiltered = useMemo(() => {
    if (activeTab === 'All') return cases;
    if (activeTab === 'Simulated') return cases.filter((c) => c.type === 'simulated');
    if (activeTab === 'Guided') return cases.filter((c) => c.type === 'guided');
    if (activeTab === 'Reviewed By Me') return cases.filter((c) => c.selfReviewed);
    return cases;
  }, [activeTab, cases]);

  const filteredCases = useMemo(() => {
    if (!searchTerm.trim()) return tabFiltered;
    const q = searchTerm.trim().toLowerCase();
    return tabFiltered.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.system.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [tabFiltered, searchTerm]);

  // Pagination bounds
  const totalPages = Math.ceil(filteredCases.length / PAGE_SIZE);
  const paginatedCases = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCases.slice(start, start + PAGE_SIZE);
  }, [filteredCases, currentPage]);

  // DataTable columns definition
  const tableColumns = [
    {
      key: 'title',
      label: 'Case Title',
      width: '28%',
      render: (row) => <span className="font-medium text-ink">{row.title}</span>,
    },
    {
      key: 'type',
      label: 'Type',
      width: '12%',
      render: (row) => (
        <Badge
          tone={row.type}
          label={row.type === 'simulated' ? 'Simulated' : 'Guided'}
        />
      ),
    },
    {
      key: 'accessMode',
      label: 'Mode',
      width: '12%',
      render: (row) => (
        <span className="text-xs border border-border rounded-full px-2.5 py-0.5 text-text-secondary select-none font-medium">
          {row.accessMode === 'practice' ? 'Practice' : 'Real'}
        </span>
      ),
    },
    {
      key: 'system',
      label: 'System',
      width: '16%',
    },
    {
      key: 'status',
      label: 'Status',
      width: '12%',
      render: (row) => <Badge tone={statusToBadgeTone(row.status)} label={row.status} />,
    },
    {
      key: 'lastUpdated',
      label: 'Last Updated',
      width: '12%',
      render: (row) => <span>{formatDate(row.lastUpdated)}</span>,
    },
    {
      key: 'score',
      label: 'Score',
      width: '8%',
      align: 'right',
      render: (row) => <span>{row.score !== null ? `${row.score}%` : '—'}</span>,
    },
  ];

  // Actions menu generator for each row
  const renderRowActions = (row) => {
    const isEditable = row.status === 'In Progress';
    const menuActions = [
      {
        label: 'View Details',
        icon: Eye,
        onClick: () => setViewCase(row),
      },
      {
        label: 'Edit Case',
        icon: Edit2,
        disabled: !isEditable,
        onClick: () => handleOpenEdit(row),
      },
      {
        label: 'Delete Log',
        icon: Trash2,
        tone: 'danger',
        onClick: () => setDeleteConfirmCase(row),
      },
    ];

    return <ActionsMenu actions={menuActions} />;
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium text-ink">My Cases</h1>
          <p className="text-sm text-text-secondary mt-1">Log, track and reflect on your clinical learning.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end">
          <SearchInput placeholder="Search cases..." value={searchTerm} onChange={setSearchTerm} />
          <button
            onClick={() => setNewCaseOpen(true)}
            className="btn-primary py-2 px-3 flex items-center gap-2"
          >
            <Plus size={16} /> New Case
          </button>
        </div>
      </div>

      {/* Access mode contextual information banner */}
      <AccessModeBanner />

      {/* Case category filter tabs */}
      <div className="border-b border-border">
        <TabList
          tabs={['All', 'Simulated', 'Guided', 'Reviewed By Me']}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* Case Logs Grid list */}
      <div className="space-y-2">
        <DataTable
          columns={tableColumns}
          rows={paginatedCases}
          emptyMessage="No clinical case log records match your filter criteria."
          rowActions={renderRowActions}
        />
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filteredCases.length}
          pageSize={PAGE_SIZE}
        />
      </div>

      {/* New Case Creator Overlay Dialog */}
      <NewCaseModal
        isOpen={newCaseOpen}
        onClose={() => setNewCaseOpen(false)}
        onCreate={handleCreateCase}
      />

      {/* Read-only Case Detail modal */}
      {viewCase && (
        <Modal
          isOpen={!!viewCase}
          onClose={() => setViewCase(null)}
          title="Case Detail Summary"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-base font-medium text-ink leading-snug">{viewCase.title}</h3>
                <p className="text-xs text-text-secondary mt-1">ID: {viewCase.id}</p>
              </div>
              <Badge tone={statusToBadgeTone(viewCase.status)} label={viewCase.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-text-muted block">Body System</span>
                <span className="text-ink font-medium">{viewCase.system}</span>
              </div>
              <div>
                <span className="text-text-muted block">Case Type</span>
                <Badge
                  tone={viewCase.type}
                  label={viewCase.type === 'simulated' ? 'Simulated' : 'Guided'}
                />
              </div>
              <div>
                <span className="text-text-muted block">Access Mode</span>
                <span className="text-ink font-medium capitalize">{viewCase.accessMode}</span>
              </div>
              <div>
                <span className="text-text-muted block">Case Score</span>
                <span className="text-ink font-medium">{viewCase.score !== null ? `${viewCase.score}%` : '—'}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-border/60">
              <span className="text-xs text-text-muted block mb-1">Student Self-Reflection Reflection</span>
              <p className="text-xs text-text-secondary leading-relaxed bg-paper/60 p-3 rounded-lg border border-border/40 font-normal">
                {viewCase.selfReviewed
                  ? 'Patient presented with classical symptoms. Diagnosed and referred to clinical supervisor. Reflection completed, clinical targets verified.'
                  : 'Diagnostic markers analyzed. Self-reflection summary report is pending. Verification expected in peer group session.'}
              </p>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit In-Progress Case modal */}
      {editCase && (
        <Modal
          isOpen={!!editCase}
          onClose={() => setEditCase(null)}
          title="Edit Case Details"
          footer={
            <>
              <button onClick={() => setEditCase(null)} className="btn-secondary py-2 px-4">
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={!editTitle.trim() || !editSystem}
                className="btn-primary py-2 px-4"
              >
                Save Changes
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="label">Case Title</label>
              <input
                type="text"
                className="input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label">Body System</label>
              <select
                className="input"
                value={editSystem}
                onChange={(e) => setEditSystem(e.target.value)}
                required
              >
                <option value="Respiratory System">Respiratory System</option>
                <option value="Cardiovascular">Cardiovascular</option>
                <option value="ENT">ENT</option>
                <option value="Endocrine">Endocrine</option>
                <option value="Gastrointestinal">Gastrointestinal</option>
                <option value="Musculoskeletal">Musculoskeletal</option>
              </select>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmCase && (
        <Modal
          isOpen={!!deleteConfirmCase}
          onClose={() => setDeleteConfirmCase(null)}
          title="Confirm Log Removal"
          footer={
            <>
              <button onClick={() => setDeleteConfirmCase(null)} className="btn-secondary py-2 px-4">
                Cancel
              </button>
              <button
                onClick={handleDeleteCase}
                className="btn-secondary py-2 px-4 border-warning text-warning hover:bg-warning-bg/40 font-medium"
              >
                Delete Log Entry
              </button>
            </>
          }
        >
          <div className="flex gap-3 text-sm text-text-secondary leading-relaxed">
            <AlertTriangle className="text-warning shrink-0" size={20} />
            <div>
              <p className="font-medium text-ink">Are you sure you want to delete this case log?</p>
              <p className="mt-1">
                You are about to permanently delete <span className="font-semibold text-ink">"{deleteConfirmCase.title}"</span>. This action cannot be undone.
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
