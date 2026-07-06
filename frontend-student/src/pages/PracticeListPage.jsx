import { useNavigate } from 'react-router-dom'
import { Plus, ClipboardList, BarChart2 } from 'lucide-react'
import { usePracticeCases, usePracticeProgress } from '../api/hooks/useStudentApi'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { formatDate } from '../utils/dateUtils'

const TYPE_LABELS = {
  simulated_case: 'Simulated Case',
  case_discussion_log: 'Case Discussion',
  guided_template: 'Guided Template',
}

const REVIEW_BADGE = {
  not_submitted: 'badge-gray',
  pending: 'badge-amber',
  reviewed: 'badge-teal',
}

export default function PracticeListPage() {
  const navigate = useNavigate()
  const { data: cases, isLoading } = usePracticeCases()
  const { data: progress } = usePracticeProgress()

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      {/* Header — Purple accent for Practice Mode */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-600 text-xs font-semibold">
              Practice Mode
            </div>
          </div>
          <h1 className="page-title">Practice Case Log</h1>
          <p className="page-subtitle">Simulated cases and discussions for learning</p>
        </div>
        <div className="flex gap-2">
          {['simulated_case', 'case_discussion_log', 'guided_template'].map(type => (
            <button
              key={type}
              onClick={() => navigate(`/case-log/practice/new/${type}`)}
              className="btn-purple hidden md:flex text-xs px-3 py-2"
            >
              <Plus size={14} /> {TYPE_LABELS[type].split(' ')[0]}
            </button>
          ))}
          <button
            onClick={() => navigate('/case-log/practice/new/simulated_case')}
            className="btn-purple md:hidden"
          >
            <Plus size={16} /> New
          </button>
        </div>
      </div>

      {/* Progress chart */}
      {progress && progress.totalCases > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={18} className="text-purple-500" />
            <h2 className="font-semibold text-gray-800">Progress by Category</h2>
            <span className="ml-auto text-sm text-gray-500">{progress.totalCases} total cases</span>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progress.byCategory} barSize={28}>
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {progress.byCategory.map((_, i) => (
                    <Cell key={i} fill="#534AB7" fillOpacity={0.7 + (i % 3) * 0.1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Cases list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-card" />)}
        </div>
      ) : cases?.length === 0 ? (
        <div className="empty-state card">
          <ClipboardList size={40} className="text-purple-200 mb-3" />
          <p className="text-gray-500 font-medium">No practice cases yet</p>
          <p className="text-sm text-gray-400 mt-1">Start with a simulated case or discussion log</p>
          <button onClick={() => navigate('/case-log/practice/new/simulated_case')} className="mt-4 btn-purple">
            <Plus size={16} /> Create First Case
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {cases?.map((c) => (
            <div
              key={c._id}
              onClick={() => navigate(`/case-log/practice/${c._id}`)}
              className="card hover:shadow-card-hover transition-all cursor-pointer flex items-start gap-4 group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full font-medium">
                    {TYPE_LABELS[c.type]}
                  </span>
                  <span className="text-xs text-gray-400">{c.caseCategory}</span>
                </div>
                <p className="font-semibold text-gray-800 group-hover:text-purple-600 transition-colors">{c.title}</p>
                <p className="text-xs text-gray-400 mt-1">{formatDate(c.createdAt)}</p>
              </div>
              <div className="shrink-0 flex flex-col items-end gap-1">
                <span className={REVIEW_BADGE[c.reviewStatus] || 'badge-gray'}>
                  {c.reviewStatus.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
