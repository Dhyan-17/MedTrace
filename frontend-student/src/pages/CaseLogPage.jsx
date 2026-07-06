import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ClipboardList, BookOpen, Filter, Eye } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCaseLogs, useCreateCaseLog } from '../api/hooks/useStudentApi'
import PracticeListPage from './PracticeListPage'
import { formatDate } from '../utils/dateUtils'
import toast from 'react-hot-toast'

// ── Real Case Log View (Sem 9) ────────────────────────────────────────────────

function RealCaseLogView() {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const { data: cases, isLoading } = useCaseLogs(statusFilter || undefined)

  const statusTabs = ['All Cases', 'Approved', 'Pending Review', 'Drafts', 'Rejected']
  const statusValues = {
    'All Cases': '',
    'Approved': 'approved',
    'Pending Review': 'pending_review',
    'Drafts': 'draft',
    'Rejected': 'rejected',
  }

  const counts = {
    total: cases?.length || 0,
    approved: cases?.filter((c) => c.status === 'approved').length || 0,
    pending_review: cases?.filter((c) => c.status === 'pending_review').length || 0,
    draft: cases?.filter((c) => c.status === 'draft').length || 0,
    rejected: cases?.filter((c) => c.status === 'rejected').length || 0,
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Case Log</h1>
          <p className="page-subtitle">Real clinical case documentation</p>
        </div>
        <button onClick={() => setShowNewForm(true)} className="btn-primary">
          <Plus size={16} /> New Case
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: 'Total', value: counts.total, color: 'bg-gray-50 text-gray-600' },
          { label: 'Approved', value: counts.approved, color: 'bg-teal-50 text-teal-600' },
          { label: 'Pending', value: counts.pending_review, color: 'bg-amber-50 text-amber-600' },
          { label: 'Drafts', value: counts.draft, color: 'bg-gray-50 text-gray-600' },
          { label: 'Rejected', value: counts.rejected, color: 'bg-danger-50 text-danger-500' },
        ].map(s => (
          <div key={s.label} className={`card p-3 text-center ${s.color}`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {statusTabs.map(tab => (
          <button
            key={tab}
            onClick={() => setStatusFilter(statusValues[tab])}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              statusFilter === statusValues[tab]
                ? 'bg-teal-500 text-white'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="card space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-14 w-full" />)}
        </div>
      ) : cases?.length === 0 ? (
        <div className="empty-state card">
          <ClipboardList size={40} className="text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No cases yet</p>
          <button onClick={() => setShowNewForm(true)} className="mt-3 btn-primary">
            <Plus size={16} /> Add First Case
          </button>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Case Details', 'Department', 'Patient', 'Diagnosis', 'Status', 'Date', ''].map(h => (
                    <th key={h} className="table-head text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {cases?.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="table-cell">
                      <p className="font-medium text-gray-800 text-sm">{c.title}</p>
                      <p className="mono text-xs text-gray-400">{c.caseNumber}</p>
                    </td>
                    <td className="table-cell">
                      <span className="badge-teal">{c.department}</span>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm">{c.patient?.name || '—'}</p>
                      <p className="text-xs text-gray-400">{c.patient?.age && `${c.patient.age}y`} {c.patient?.gender}</p>
                    </td>
                    <td className="table-cell max-w-[160px]">
                      <p className="text-sm truncate">{c.diagnosis || '—'}</p>
                    </td>
                    <td className="table-cell"><CaseStatusBadge status={c.status} /></td>
                    <td className="table-cell mono text-xs text-gray-400">{formatDate(c.createdAt)}</td>
                    <td className="table-cell">
                      <button
                        onClick={() => navigate(`/case-log/${c._id}`)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-all"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showNewForm && <NewCaseModal onClose={() => setShowNewForm(false)} />}
    </div>
  )
}

function NewCaseModal({ onClose }) {
  const createMutation = useCreateCaseLog()
  const [form, setForm] = useState({ title: '', department: '', diagnosis: '', status: 'draft' })

  const handleSubmit = async (status) => {
    if (!form.title || !form.department) { toast.error('Title and department are required'); return }
    try {
      await createMutation.mutateAsync({ ...form, status })
      toast.success(status === 'draft' ? 'Case saved as draft' : 'Case submitted for review')
      onClose()
    } catch (err) { toast.error(err?.message || 'Failed to save case') }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-800 text-lg">New Case Log</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="p-6 space-y-4">
          {[
            { label: 'Case Title', key: 'title', placeholder: 'e.g. Acute MI presentation' },
            { label: 'Department', key: 'department', placeholder: 'e.g. General Medicine' },
            { label: 'Diagnosis', key: 'diagnosis', placeholder: 'Primary diagnosis' },
          ].map(f => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input className="input" placeholder={f.placeholder}
                value={form[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
            </div>
          ))}
        </div>
        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={() => handleSubmit('draft')} className="btn-secondary" disabled={createMutation.isPending}>Save Draft</button>
          <button onClick={() => handleSubmit('pending_review')} className="btn-primary" disabled={createMutation.isPending}>Submit for Review</button>
        </div>
      </div>
    </div>
  )
}

function CaseStatusBadge({ status }) {
  const map = { draft: 'badge-gray', pending_review: 'badge-amber', approved: 'badge-teal', rejected: 'badge-red' }
  const label = { draft: 'Draft', pending_review: 'Pending', approved: 'Approved', rejected: 'Rejected' }
  return <span className={map[status] || 'badge-gray'}>{label[status] || status}</span>
}

// ── CaseLog router: branches on currentSemester ───────────────────────────────

export default function CaseLogPage() {
  const { currentSemester } = useAuth()

  if (currentSemester === 9) return <RealCaseLogView />
  return <PracticeListPage />
}
