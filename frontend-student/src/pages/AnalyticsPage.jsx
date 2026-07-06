import { useStreak, useReadinessScore, useProgressOverview, useAccuracy } from '../api/hooks/useStudentApi'
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { Activity, TrendingUp, BookOpen } from 'lucide-react'

// Simple streak calendar grid component
function StreakCalendar({ calendar }) {
  // Show last 35 days (5 rows × 7 days)
  const days = []
  for (let i = 34; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  const checkinSet = new Set(calendar.filter(c => c.completed).map(c => c.date.slice(0, 10)))

  return (
    <div>
      <div className="flex gap-0.5 flex-wrap">
        {days.map(d => (
          <div
            key={d}
            title={d}
            className={`w-[calc(100%/35-2px)] aspect-square min-w-[12px] max-w-5 rounded-[3px] transition-colors ${
              checkinSet.has(d) ? 'bg-teal-500' : 'bg-gray-100'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
        <span className="w-3 h-3 rounded-[2px] bg-gray-100 inline-block" /> None
        <span className="w-3 h-3 rounded-[2px] bg-teal-500 inline-block ml-2" /> Completed
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const { data: streak, isLoading: streakLoading } = useStreak()
  const { data: readiness, isLoading: readinessLoading } = useReadinessScore()
  const { data: progress } = useProgressOverview()
  const { data: accuracy } = useAccuracy()

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Track your study consistency and readiness</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {/* Readiness Score */}
        <div className="card flex flex-col items-center">
          <h2 className="font-semibold text-gray-800 mb-4 self-start">Readiness Score</h2>
          {readinessLoading ? (
            <div className="skeleton h-40 w-40 rounded-full" />
          ) : (
            <>
              <div className="relative h-40 w-40">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="90%"
                    data={[{ value: readiness?.score || 0 }]} startAngle={90} endAngle={-270}>
                    <RadialBar dataKey="value" fill="#0F6E56" background={{ fill: '#E5E7EB' }} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-3xl font-bold text-teal-500">{readiness?.score || 0}</p>
                  <p className="text-xs text-gray-400">/ 100</p>
                </div>
              </div>
              <div className="mt-4 w-full space-y-2">
                {readiness?.breakdown && Object.entries(readiness.breakdown).map(([key, val]) => (
                  <div key={key} className="flex items-center gap-2">
                    <p className="text-xs text-gray-500 w-28 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-teal-400 rounded-full" style={{ width: `${val}%` }} />
                    </div>
                    <p className="text-xs font-medium text-gray-600 w-8 text-right">{val}%</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Streak */}
        <div className="card md:col-span-2">
          <div className="flex items-center gap-4 mb-5">
            <div className="flex-1">
              <h2 className="font-semibold text-gray-800">Study Streak</h2>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-teal-500">{streak?.currentStreak || 0}</p>
              <p className="text-xs text-gray-400">Current streak</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-600">{streak?.longestStreak || 0}</p>
              <p className="text-xs text-gray-400">Longest streak</p>
            </div>
          </div>
          {streakLoading ? (
            <div className="skeleton h-24 w-full rounded-xl" />
          ) : (
            <StreakCalendar calendar={streak?.calendar || []} />
          )}
        </div>
      </div>

      {/* Accuracy / category breakdown */}
      {accuracy?.byCategory?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Case Review Rate by Category</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accuracy.byCategory} barSize={32}>
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="reviewRate" radius={[4, 4, 0, 0]}>
                  {accuracy.byCategory.map((_, i) => (
                    <Cell key={i} fill={['#0F6E56', '#534AB7', '#854F0B', '#B3261E', '#6366F1'][i % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Progress overview */}
      {progress && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Semester Progress</h2>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-teal-500 rounded-full transition-all" style={{ width: `${progress.unlockPercent}%` }} />
            </div>
            <span className="text-sm font-semibold text-teal-600">{progress.unlockPercent}%</span>
          </div>
          <p className="text-xs text-gray-400 mt-2">{progress.unlockedSemesters.length} of {progress.totalSemesters} semesters unlocked</p>
        </div>
      )}
    </div>
  )
}
