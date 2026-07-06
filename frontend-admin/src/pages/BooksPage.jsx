import { useState, useRef } from 'react'
import { useAdminBooks, useCreateBook, useDeleteBook, useBookAccessCount } from '../api/hooks/useAdminApi'
import { Plus, BookOpen, Trash2, ShieldAlert, BarChart2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BooksPage() {
  const [semesterFilter, setSemesterFilter] = useState('')
  const [fieldFilter, setFieldFilter] = useState('')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [statsBookId, setStatsBookId] = useState(null)
  const [statsBookTitle, setStatsBookTitle] = useState('')

  const { data: books, isLoading } = useAdminBooks(
    semesterFilter ? parseInt(semesterFilter, 10) : undefined,
    fieldFilter || undefined
  )

  const deleteMutation = useDeleteBook()

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this book? This will permanently remove the file from the server.')) return
    try {
      await deleteMutation.mutateAsync(id)
      toast.success('Book deleted successfully')
    } catch {
      toast.error('Failed to delete book')
    }
  }

  const fields = [...new Set((books || []).map(b => b.fieldTag))].filter(Boolean)

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Book Management</h1>
          <p className="page-subtitle">Add and configure curriculum textbooks, tags, and track student access rates</p>
        </div>
        <button onClick={() => setShowUploadModal(true)} className="btn-primary">
          <Plus size={16} /> Upload Textbook
        </button>
      </div>

      {/* Filters row */}
      <div className="card flex gap-4 flex-wrap items-center">
        <div className="flex-1 min-w-[200px]">
          <select
            className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={semesterFilter}
            onChange={e => setSemesterFilter(e.target.value)}
          >
            <option value="">All Semesters</option>
            {Array.from({ length: 9 }, (_, i) => i + 1).map(sem => (
              <option key={sem} value={sem}>Semester {sem}</option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <select
            className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={fieldFilter}
            onChange={e => setFieldFilter(e.target.value)}
          >
            <option value="">All Field Tags</option>
            {fields.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
      ) : !books || books.length === 0 ? (
        <div className="empty-state card">
          <BookOpen size={40} className="text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No textbooks uploaded yet</p>
          <button onClick={() => setShowUploadModal(true)} className="mt-3 btn-primary">
            Upload First Book
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {books.map(b => (
            <div key={b._id} className="relative card flex flex-col items-center justify-center p-4 border-gray-200 bg-white hover:shadow-card hover:border-purple-300 transition-all min-h-[140px] text-center group">
              <BookOpen size={24} className="text-purple-600 mb-2" />
              <p className="text-sm font-semibold text-gray-800 leading-tight">{b.title}</p>
              <div className="flex gap-1.5 mt-2">
                <span className="badge-purple">Sem {b.semester}</span>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{b.fieldTag}</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-2">Opened {b.accessCount} times</p>

              {/* Action overlays on hover */}
              <div className="absolute inset-0 bg-white/90 rounded-card flex items-center justify-center gap-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => { setStatsBookId(b._id); setStatsBookTitle(b.title) }}
                  className="p-2 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
                  title="View Access Statistics"
                >
                  <BarChart2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(b._id)}
                  className="p-2 rounded-lg bg-danger-50 text-danger-500 hover:bg-danger-100 transition-colors"
                  title="Delete Book"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showUploadModal && <UploadBookModal onClose={() => setShowUploadModal(false)} />}
      {statsBookId && <BookStatsModal id={statsBookId} title={statsBookTitle} onClose={() => setStatsBookId(null)} />}
    </div>
  )
}

function UploadBookModal({ onClose }) {
  const fileRef = useRef(null)
  const createMutation = useCreateBook()
  const [form, setForm] = useState({ title: '', semester: '7', fieldTag: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) { toast.error('Please select a PDF file'); return }
    if (!form.title || !form.fieldTag) { toast.error('All text fields are required'); return }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('title', form.title)
    formData.append('semester', form.semester)
    formData.append('fieldTag', form.fieldTag)

    try {
      await createMutation.mutateAsync(formData)
      toast.success('Book uploaded and indexed')
      onClose()
    } catch {
      toast.error('Failed to upload textbook')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-800 text-lg">Upload Curriculum Textbook</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="e.g. Harrison General Medicine" value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Target Semester</label>
              <select className="input" value={form.semester} onChange={e => setForm(p => ({ ...p, semester: e.target.value }))}>
                {Array.from({ length: 9 }, (_, i) => i + 1).map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Field / Speciality</label>
              <input className="input" placeholder="e.g. Medicine" value={form.fieldTag}
                onChange={e => setForm(p => ({ ...p, fieldTag: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">PDF File</label>
            <input ref={fileRef} type="file" className="input" accept=".pdf" />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? 'Uploading...' : 'Upload File'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function BookStatsModal({ id, title, onClose }) {
  const [range, setRange] = useState('weekly')
  const { data: stats, isLoading } = useBookAccessCount(id, range)

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="font-bold text-gray-800 text-base line-clamp-2">{title}</h2>
            <p className="text-xs text-gray-400 mt-0.5">Access analytics log</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
          {['weekly', 'monthly'].map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`flex-1 py-1 text-[11px] font-semibold rounded-md transition-all capitalize ${
                range === r ? 'bg-white text-purple-600 shadow' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <div className="skeleton h-12 w-full" />
            <div className="skeleton h-12 w-full" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-lg text-center">
              <p className="text-2xl font-bold text-teal-600">{stats?.accessInRange}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">Clicks in range</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
              <p className="text-2xl font-bold text-purple-600">{stats?.uniqueStudents}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">Unique readers</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center col-span-2">
              <p className="text-xl font-bold text-gray-700">{stats?.totalAccess}</p>
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">All-time open count</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
