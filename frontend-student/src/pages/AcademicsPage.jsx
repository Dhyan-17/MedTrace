import { useState } from 'react'
import { BookOpen, Lock, CheckCircle, Filter, GraduationCap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  useAcademicsOverview,
  useBooks,
  useDailyCheckin,
  useAccessBook,
} from '../api/hooks/useStudentApi'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import toast from 'react-hot-toast'

const ALL_SEMESTERS = Array.from({ length: 9 }, (_, i) => i + 1)

export default function AcademicsPage() {
  const { unlockedSemesters, currentSemester } = useAuth()
  const [selectedSem, setSelectedSem] = useState(currentSemester || 7)
  const [fieldFilter, setFieldFilter] = useState('')

  const { data: overview, isLoading: overviewLoading } = useAcademicsOverview()
  const { data: books, isLoading: booksLoading } = useBooks(selectedSem, fieldFilter || undefined)
  const checkinMutation = useDailyCheckin()
  const accessBookMutation = useAccessBook()

  const todayStr = new Date().toISOString().slice(0, 10)
  const checkedInToday = overview?.dailyCheckins?.some(
    (c) => new Date(c.date).toISOString().slice(0, 10) === todayStr && c.completed
  )

  const handleCheckin = async () => {
    if (checkedInToday) return
    try {
      await checkinMutation.mutateAsync(undefined)
      toast.success("Today's study task marked complete! 🎉")
    } catch { toast.error('Check-in failed. Try again.') }
  }

  const handleBookClick = async (book) => {
    if (book.locked) { toast.error(`Semester ${book.semester} is locked`); return }
    try {
      const { fileUrl } = await accessBookMutation.mutateAsync(book._id)
      window.open(fileUrl, '_blank')
    } catch { toast.error('Failed to open book') }
  }

  const isSemUnlocked = (sem) => sem <= 6 || (unlockedSemesters || []).includes(sem)

  const fieldTags = [...new Set((books || []).map((b) => b.fieldTag))].filter(Boolean)

  const attendanceData = overview ? [
    { name: 'Attended', value: overview.attendance.attendedClasses },
    { name: 'Absent', value: overview.attendance.totalClasses - overview.attendance.attendedClasses },
  ] : []

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Academics</h1>
        <p className="page-subtitle">Semester resources, attendance, and daily tracker</p>
      </div>

      {/* Semester Pills */}
      <div className="card">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Select Semester</p>
        <div className="flex flex-wrap gap-2">
          {ALL_SEMESTERS.map(sem => {
            const unlocked = isSemUnlocked(sem)
            return (
              <button
                key={sem}
                onClick={() => unlocked ? setSelectedSem(sem) : toast.error(`Semester ${sem} is locked`)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-all ${
                  selectedSem === sem
                    ? 'bg-teal-500 text-white border-teal-500 shadow-sm'
                    : unlocked
                    ? 'border-teal-200 text-teal-600 bg-teal-50 hover:bg-teal-100'
                    : 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed'
                }`}
                title={!unlocked ? `Semester ${sem} is locked` : undefined}
              >
                {!unlocked && <Lock size={11} />}
                Sem {sem}
                {sem === currentSemester && <span className="text-[10px] opacity-70">current</span>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Attendance */}
        <div className="card md:col-span-1">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <GraduationCap size={18} className="text-teal-500" /> Attendance
          </h2>
          {overviewLoading ? (
            <div className="skeleton h-40 w-full rounded-xl" />
          ) : (
            <>
              <div className="h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={attendanceData} dataKey="value" innerRadius="55%" outerRadius="80%" startAngle={90} endAngle={-270}>
                      <Cell fill="#0F6E56" />
                      <Cell fill="#E5E7EB" />
                    </Pie>
                    <Tooltip formatter={(v) => `${v} classes`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center -mt-2">
                <p className="text-3xl font-bold text-teal-500">{overview?.attendance.attendancePercent || 0}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  {overview?.attendance.attendedClasses || 0} / {overview?.attendance.totalClasses || 0} classes
                </p>
                {(overview?.attendance.attendancePercent || 0) < 75 && (
                  <p className="text-xs text-amber-500 mt-1 font-medium">⚠ Below 75% minimum</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Daily Check-in */}
        <div className="card md:col-span-2">
          <h2 className="font-semibold text-gray-800 mb-4">Daily Study Tracker</h2>
          <div className="flex items-start gap-4 p-4 rounded-xl bg-teal-50/50 border border-teal-100">
            <div className="flex-1">
              <p className="font-medium text-gray-800">Did you complete today's task?</p>
              <p className="text-sm text-gray-500 mt-1">
                {checkedInToday ? 'You\'ve checked in today! Keep it up 🌟' : 'Mark your daily study as complete.'}
              </p>
            </div>
            <button
              onClick={handleCheckin}
              disabled={checkedInToday || checkinMutation.isPending}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                checkedInToday
                  ? 'bg-teal-500 text-white cursor-default'
                  : 'btn-primary'
              }`}
            >
              <CheckCircle size={16} />
              {checkedInToday ? 'Done!' : 'Check In'}
            </button>
          </div>

          {/* Recent checkin streak mini-display */}
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">Last 7 days</p>
            <div className="flex gap-1.5">
              {Array.from({ length: 7 }, (_, i) => {
                const d = new Date()
                d.setDate(d.getDate() - (6 - i))
                const ds = d.toISOString().slice(0, 10)
                const done = overview?.dailyCheckins?.some(
                  (c) => new Date(c.date).toISOString().slice(0, 10) === ds && c.completed
                )
                return (
                  <div
                    key={i}
                    className={`flex-1 h-8 rounded-md flex items-center justify-center text-xs font-medium transition-all ${
                      done ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-400'
                    }`}
                    title={ds}
                  >
                    {d.toLocaleDateString('en', { weekday: 'narrow' })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Books */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Books — Semester {selectedSem}</h2>
          {/* Field filter chips */}
          {fieldTags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Filter size={14} className="text-gray-400" />
              {fieldTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setFieldFilter(fieldFilter === tag ? '' : tag)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all border ${
                    fieldFilter === tag ? 'bg-teal-500 text-white border-teal-500' : 'border-gray-200 text-gray-500 hover:border-teal-300'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {booksLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
          </div>
        ) : books?.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={40} className="text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No books for Semester {selectedSem}</p>
            <p className="text-sm text-gray-400 mt-1">Books will appear here once uploaded by your admin</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {(books || []).map((book) => (
              <div
                key={book._id}
                onClick={() => handleBookClick(book)}
                className={`relative flex flex-col items-center justify-center p-4 rounded-[28px] border-2 transition-all cursor-pointer min-h-[130px] text-center ${
                  book.locked
                    ? 'border-gray-200 bg-gray-50 opacity-60 cursor-default'
                    : 'border-teal-100 bg-teal-50/30 hover:border-teal-300 hover:bg-teal-50 hover:shadow-card'
                }`}
              >
                {book.locked && (
                  <div className="absolute top-2 right-2 text-gray-400">
                    <Lock size={14} />
                  </div>
                )}
                <BookOpen size={24} className={book.locked ? 'text-gray-400 mb-2' : 'text-teal-500 mb-2'} />
                <p className="text-sm font-semibold text-gray-800 leading-tight">{book.title}</p>
                <span className={`mt-2 text-xs px-2 py-0.5 rounded-full font-medium ${
                  book.locked ? 'bg-gray-200 text-gray-500' : 'bg-teal-100 text-teal-700'
                }`}>
                  {book.fieldTag}
                </span>
                {book.locked && book.unlockEta?.daysRemaining !== null && (
                  <p className="text-xs text-amber-500 mt-1">🔒 {book.unlockEta.daysRemaining}d</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
