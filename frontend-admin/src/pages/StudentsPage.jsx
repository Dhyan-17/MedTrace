import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudents } from '../api/hooks/useAdminApi'
import { Search, Shield, Eye } from 'lucide-react'
import { DEGREES, DEGREE_LABELS } from '../constants/degrees'

export default function StudentsPage() {
  const navigate = useNavigate()
  const [degree, setDegree] = useState('mbbs')
  const [search, setSearch] = useState('')
  const [semester, setSemester] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('createdAt_desc')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useStudents(degree, {
    search: search || undefined,
    semester: semester ? parseInt(semester, 10) : undefined,
    status: status || undefined,
    sort,
    page,
    limit: 15,
  })

  const statusStyles = {
    active: 'badge-teal',
    pending: 'badge-amber',
    suspended: 'badge-red',
  }

  const handleSearchChange = (e) => {
    setSearch(e.target.value)
    setPage(1)
  }

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="page-title">Student Management</h1>
        <p className="page-subtitle">Search, suspend, view logs, overrides, and force-unlock student semesters</p>
      </div>

      {/* Degree tabs */}
      <div className="flex gap-2 border-b border-gray-100 pb-px">
        {Object.values(DEGREES).map((d) => (
          <button
            key={d}
            onClick={() => { setDegree(d); setPage(1); }}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all -mb-px ${
              degree === d
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {DEGREE_LABELS[d]}
          </button>
        ))}
      </div>

      {/* Filters card */}
      <div className="card grid md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by name or MedID..."
            value={search}
            onChange={handleSearchChange}
          />
        </div>

        {/* Semester filter */}
        <div>
          <select className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={semester} onChange={handleFilterChange(setSemester)}>
            <option value="">All Semesters</option>
            {Array.from({ length: 9 }, (_, i) => i + 1).map(sem => (
              <option key={sem} value={sem}>Semester {sem}</option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div>
          <select className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={status} onChange={handleFilterChange(setStatus)}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {/* Sort */}
        <div>
          <select className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={sort} onChange={handleFilterChange(setSort)}>
            <option value="createdAt_desc">Newest Registered</option>
            <option value="name_asc">Name (A-Z)</option>
            <option value="semester_desc">Highest Semester</option>
          </select>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="card space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14 w-full" />)}
        </div>
      ) : !data || data.students.length === 0 ? (
        <div className="empty-state card">
          <Shield size={36} className="text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No students match the criteria</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Student details', 'MedID', 'Enrollment', 'Semester', 'Status', ''].map(h => (
                      <th key={h} className="table-head text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.students.map(s => (
                    <tr key={s._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="table-cell">
                        <p className="font-semibold text-gray-800 text-sm">{s.name}</p>
                        <p className="text-xs text-gray-400">{s.email}</p>
                      </td>
                      <td className="table-cell mono font-medium text-xs text-gray-500">{s.medId}</td>
                      <td className="table-cell">
                        <p className="text-sm">Year {s.enrollmentYear}</p>
                        <p className="text-xs text-gray-400">Sem {s.enrolledSemester} start</p>
                      </td>
                      <td className="table-cell font-semibold text-teal-600 text-sm">Sem {s.currentSemester}</td>
                      <td className="table-cell">
                        <span className={statusStyles[s.status] || 'badge-gray'}>{s.status}</span>
                      </td>
                      <td className="table-cell">
                        <button
                          onClick={() => navigate(`/students/${degree}/${s._id}`)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-all"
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

          {/* Pagination */}
          {data.total > data.limit && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                Showing {Math.min(data.total, (page - 1) * data.limit + 1)}–{Math.min(data.total, page * data.limit)} of {data.total} students
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  Previous
                </button>
                <button
                  disabled={page * data.limit >= data.total}
                  onClick={() => setPage(page + 1)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
