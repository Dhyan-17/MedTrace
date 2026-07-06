import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCaseLog } from '../api/hooks/useStudentApi'
import { formatDate } from '../utils/dateUtils'

const STATUS_STYLE = {
  draft: 'badge-gray', pending_review: 'badge-amber', approved: 'badge-teal', rejected: 'badge-red',
}

export default function RealCaseDetailPage() {
  const { caseId } = useParams()
  const navigate = useNavigate()
  const { data, isLoading } = useCaseLog(caseId)

  if (isLoading) return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-card" />)}
    </div>
  )

  if (!data) return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="card text-danger-500">Case not found.</div>
    </div>
  )

  const sections = [
    { label: 'Diagnosis', value: data.diagnosis },
    { label: 'History Notes', value: data.historyNotes },
    { label: 'Examination Notes', value: data.examinationNotes },
    { label: 'Treatment Notes', value: data.treatmentNotes },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6">
        <ArrowLeft size={16} /> Back to Case Log
      </button>

      <div className="space-y-5">
        {/* Header */}
        <div className="card">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="mono text-xs text-gray-400 mb-1">{data.caseNumber}</p>
              <h1 className="text-xl font-bold text-gray-800">{data.title}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="badge-teal">{data.department}</span>
                <span className={STATUS_STYLE[data.status] || 'badge-gray'}>
                  {data.status.replace('_', ' ')}
                </span>
                <span className="text-xs text-gray-400 mono">{formatDate(data.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Patient info */}
          {data.patient && (
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4">
              {[
                { label: 'Patient', value: data.patient.name },
                { label: 'Age', value: data.patient.age ? `${data.patient.age} years` : null },
                { label: 'Gender', value: data.patient.gender },
              ].map(f => f.value && (
                <div key={f.label}>
                  <p className="text-xs text-gray-400 font-medium">{f.label}</p>
                  <p className="text-sm text-gray-800 font-medium mt-0.5">{f.value}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clinical sections */}
        {sections.map(s => s.value && (
          <div key={s.label} className="card">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{s.label}</h2>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{s.value}</p>
          </div>
        ))}

        {/* Faculty feedback */}
        {data.facultyFeedback && (
          <div className="card border-teal-200 bg-teal-50/30">
            <h2 className="text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2">Faculty Feedback</h2>
            <p className="text-sm text-gray-700">{data.facultyFeedback}</p>
            {data.reviewedAt && <p className="text-xs text-gray-400 mt-2 mono">{formatDate(data.reviewedAt)}</p>}
          </div>
        )}
      </div>
    </div>
  )
}
