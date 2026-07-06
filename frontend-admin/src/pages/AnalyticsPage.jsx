import { useState } from 'react'
import { useAdminAnalyticsOverview } from '../api/hooks/useAdminApi'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { Activity, BookOpen, GraduationCap, Users } from 'lucide-react'
import { DEGREES, DEGREE_LABELS } from '../constants/degrees'

export default function AnalyticsPage() {
  const [range, setRange] = useState('weekly')
  const [degree, setDegree] = useState('combined')
  const { data, isLoading, error } = useAdminAnalyticsOverview(degree, range)

  if (isLoading) return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="skeleton h-10 w-72 mb-2" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-card" />)}
      </div>
      <div className="skeleton h-72 rounded-card" />
    </div>
  )

  if (error || !data) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="card text-danger-500 bg-danger-50 border-danger-500/20">
        Failed to load platform analytics. Please refresh.
      </div>
    </div>
  )

  const stats = [
    { label: 'Average Attendance', value: `${data.averageAttendancePercent}%`, icon: Activity, color: 'teal' },
    { label: 'Exam Pass Rate', value: `${data.examPassRate?.overall ?? 0}%`, icon: GraduationCap, color: 'purple' },
    { label: 'Total Enrolled', value: data.studentCount ?? 0, icon: Users, color: 'amber' },
    { label: 'Active Books', value: data.topAccessedBooks?.length ?? 0, icon: BookOpen, color: 'teal' },
  ]

  const colorMap = {
    teal: 'bg-teal-50 text-teal-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Platform Analytics</h1>
          <p className="page-subtitle">Aggregate metrics for student engagement and academic progress</p>
        </div>
        {/* Toggle range */}
        <div className="flex bg-gray-100 rounded-lg p-1.5 gap-1 shadow-inner border border-gray-200">
          {['weekly', 'monthly'].map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all capitalize ${
                range === r ? 'bg-white text-purple-600 shadow' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Degree tabs */}
      <div className="flex gap-2 border-b border-gray-100 pb-px">
        <button
          onClick={() => setDegree('combined')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all -mb-px ${
            degree === 'combined'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Combined View
        </button>
        {Object.values(DEGREES).map((d) => (
          <button
            key={d}
            onClick={() => setDegree(d)}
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

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="card hover:shadow-card-hover transition-shadow">
              <div className={`inline-flex p-2.5 rounded-lg mb-3 ${colorMap[stat.color]}`}>
                <Icon size={18} />
              </div>
              <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              <p className="text-xs font-medium text-gray-500 mt-1">{stat.label}</p>
            </div>
          )
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Semester distribution */}
        {data.semesterDistribution?.length > 0 ? (
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Enrollment Distribution</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.semesterDistribution} barSize={24}>
                  <XAxis dataKey="semester" tick={{ fontSize: 11 }} label={{ value: 'Semester', position: 'insideBottom', offset: -5, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} label={{ value: 'Students', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {data.semesterDistribution.map((_, i) => (
                      <Cell key={i} fill="#534AB7" fillOpacity={0.6 + (i % 4) * 0.1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="card flex flex-col items-center justify-center py-16">
            <Users size={36} className="text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm">No students currently enrolled in semesters 7-9</p>
          </div>
        )}

        {/* Top accessed books */}
        {data.topAccessedBooks?.length > 0 ? (
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Top Accessed Books</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topAccessedBooks} layout="vertical" barSize={16}>
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="title" type="category" tick={{ fontSize: 10 }} width={120} />
                  <Tooltip />
                  <Bar dataKey="accessCountInRange" radius={[0, 4, 4, 0]}>
                    {data.topAccessedBooks.map((_, i) => (
                      <Cell key={i} fill="#0F6E56" fillOpacity={0.6 + (i % 4) * 0.1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="card flex flex-col items-center justify-center py-16">
            <BookOpen size={36} className="text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm">No book access events logged in this range</p>
          </div>
        )}
      </div>
    </div>
  )
}
