import { useNavigate } from 'react-router-dom'
import { TrendingUp, BookOpen, ClipboardList, Clock, Activity, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDashboard } from '../api/hooks/useStudentApi'
import { formatDistanceToNow } from '../utils/dateUtils'

function StatCardSkeleton() {
  return <div className="card"><div className="skeleton h-4 w-24 mb-3" /><div className="skeleton h-8 w-16 mb-1" /><div className="skeleton h-3 w-32" /></div>
}

function ActivitySkeleton() {
  return (
    <div className="card">
      <div className="skeleton h-4 w-28 mb-4" />
      <div className="space-y-3">
        <div className="skeleton h-14 w-full rounded-lg" />
        <div className="skeleton h-14 w-full rounded-lg" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, isLoading, error } = useDashboard()

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <div className="skeleton h-10 w-72 mb-2" />
        <div className="skeleton h-4 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
        <ActivitySkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="card border-danger-500/20 bg-danger-50 text-danger-500">
          Failed to load dashboard. Please refresh.
        </div>
      </div>
    )
  }

  const firstName = data?.firstName || user?.name?.split(' ')[0] || 'Doctor'
  const { stats, recentActivity, accessMode } = data

  const statCards = [
    {
      label: 'Attendance',
      value: `${stats.attendancePercent}%`,
      icon: Activity,
      color: stats.attendancePercent >= 75 ? 'teal' : 'amber',
      sub: stats.attendancePercent >= 75 ? 'On track' : 'Below 75%',
    },
    ...(accessMode === 'exam-gated' ? [{
      label: 'Pending Exams',
      value: stats.pendingExamsCount,
      icon: ClipboardList,
      color: 'purple',
      sub: 'Required to unlock',
    }] : [{
      label: 'Books in Progress',
      value: stats.booksInProgress,
      icon: BookOpen,
      color: 'teal',
      sub: 'Keep reading',
    }]),
    {
      label: 'Books in Progress',
      value: stats.booksInProgress,
      icon: BookOpen,
      color: 'teal',
      sub: 'Active reading',
    },
    {
      label: 'Next Unlock',
      value: stats.nextUnlockEta.daysRemaining !== null
        ? `${stats.nextUnlockEta.daysRemaining}d`
        : '—',
      icon: Clock,
      color: 'amber',
      sub: stats.nextUnlockEta.daysRemaining !== null
        ? 'Days remaining'
        : user?.currentSemester === 9 ? 'Fully unlocked ✓' : 'Pass exam to unlock',
    },
  ].slice(0, 4)

  const colorMap = {
    teal: 'bg-teal-50 text-teal-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          {data?.greeting} 👋, {firstName}
        </h1>
        <p className="text-gray-500 mt-1">{data?.semesterLabel} • <span className="mono text-xs">{user?.medId}</span></p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon
          return (
            <div key={i} className="card hover:shadow-card-hover transition-shadow">
              <div className={`inline-flex p-2 rounded-lg mb-3 ${colorMap[card.color]}`}>
                <Icon size={18} />
              </div>
              <p className="text-2xl font-bold text-gray-800">{card.value}</p>
              <p className="text-xs font-medium text-gray-500 mt-0.5">{card.label}</p>
              <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800">Recent Case Log</h2>
            <button onClick={() => navigate('/case-log')} className="text-xs text-teal-600 hover:underline flex items-center gap-1">
              View all <ChevronRight size={12} />
            </button>
          </div>
          {recentActivity.lastCaseLogEntry ? (
            <div
              className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-teal-50/50 transition-colors cursor-pointer"
              onClick={() => navigate(`/case-log/${recentActivity.lastCaseLogEntry._id}`)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{recentActivity.lastCaseLogEntry.title}</p>
                <p className="text-xs mono text-gray-400 mt-0.5">{recentActivity.lastCaseLogEntry.caseNumber}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <CaseStatusBadge status={recentActivity.lastCaseLogEntry.status} />
                <span className="text-xs text-gray-400">{formatDistanceToNow(recentActivity.lastCaseLogEntry.createdAt)}</span>
              </div>
            </div>
          ) : (
            <div className="empty-state py-8">
              <ClipboardList size={32} className="text-gray-300 mb-2" />
              <p className="text-sm text-gray-400">No case logs yet</p>
              <button onClick={() => navigate('/case-log')} className="mt-2 text-xs text-teal-600 hover:underline">Start logging</button>
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800">Last Book Opened</h2>
            <button onClick={() => navigate('/academics')} className="text-xs text-teal-600 hover:underline flex items-center gap-1">
              Browse <ChevronRight size={12} />
            </button>
          </div>
          {recentActivity.lastBookOpened ? (
            <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{recentActivity.lastBookOpened.book.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="badge-teal">Sem {recentActivity.lastBookOpened.book.semester}</span>
                  <span className="text-xs text-gray-400">{recentActivity.lastBookOpened.book.fieldTag}</span>
                </div>
              </div>
              <span className="text-xs text-gray-400 shrink-0">{formatDistanceToNow(recentActivity.lastBookOpened.accessedAt)}</span>
            </div>
          ) : (
            <div className="empty-state py-8">
              <BookOpen size={32} className="text-gray-300 mb-2" />
              <p className="text-sm text-gray-400">No books opened yet</p>
              <button onClick={() => navigate('/academics')} className="mt-2 text-xs text-teal-600 hover:underline">Browse books</button>
            </div>
          )}
        </div>
      </div>

      {/* Widget grid — extensible placeholder */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card border-dashed border-2 border-gray-200 flex items-center justify-center min-h-[120px] text-gray-300 text-sm">
          Widget slot — coming soon
        </div>
        <div className="card border-dashed border-2 border-gray-200 flex items-center justify-center min-h-[120px] text-gray-300 text-sm">
          Widget slot — coming soon
        </div>
      </div>
    </div>
  )
}

function CaseStatusBadge({ status }) {
  const map = {
    draft: 'badge-gray',
    pending_review: 'badge-amber',
    approved: 'badge-teal',
    rejected: 'badge-red',
  }
  const label = {
    draft: 'Draft',
    pending_review: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
  }
  return <span className={map[status] || 'badge-gray'}>{label[status] || status}</span>
}
