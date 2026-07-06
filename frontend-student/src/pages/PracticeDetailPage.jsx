import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useSubmitPracticeForReview } from '../api/hooks/useStudentApi'
import api from '../api/axiosInstance'
import { formatDate } from '../utils/dateUtils'
import { useAuth } from '../context/AuthContext'
import { TERMINOLOGY } from '../constants/degrees'
import toast from 'react-hot-toast'

export default function PracticeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const submitMutation = useSubmitPracticeForReview()
  const { user } = useAuth()
  const degree = user?.degree?.toLowerCase() || 'mbbs'
  const terms = TERMINOLOGY[degree] || TERMINOLOGY.mbbs

  const { data, isLoading } = useQuery({
    queryKey: ['practice-case', id],
    queryFn: async () => {
      const res = await api.get(`/case-log/practice/${id}`)
      return res.data.data.case
    },
    enabled: !!id,
  })

  const handleSubmit = async () => {
    try {
      await submitMutation.mutateAsync(id)
      toast.success('Case submitted for review')
    } catch { toast.error('Failed to submit') }
  }

  if (isLoading) return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
      <div className="skeleton h-8 w-48" />
      <div className="skeleton h-64 rounded-card" />
    </div>
  )

  if (!data) return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="card text-danger-500">Case not found.</div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-8 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-600 text-xs font-semibold mb-2">
              Practice Mode — {data.type.replace(/_/g, ' ')}
            </div>
            <h1 className="text-xl font-bold text-gray-800">{data.title}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="badge-purple">{data.caseCategory}</span>
              <span className="text-xs text-gray-400 mono">{formatDate(data.createdAt)}</span>
            </div>
          </div>
          {data.reviewStatus === 'not_submitted' && (
            <button onClick={handleSubmit} disabled={submitMutation.isPending} className="btn-purple shrink-0">
              <Send size={14} /> Submit for Review
            </button>
          )}
        </div>

        {data.freeText && (
          <div className="card">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Case Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">{data.freeText}</p>
          </div>
        )}

        {data.guidedFields && (
          <div className="card space-y-4">
            {Object.entries(data.guidedFields).map(([key, value]) => value ? (
              <div key={key}>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  {terms[key] || key}
                </h3>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{value}</p>
              </div>
            ) : null)}
          </div>
        )}

        {data.reviewStatus !== 'not_submitted' && (
          <div className={`card ${data.reviewStatus === 'reviewed' ? 'border-teal-200 bg-teal-50/30' : 'border-amber-200 bg-amber-50/30'}`}>
            <p className="text-sm font-semibold mb-1">Review Status: <span className={data.reviewStatus === 'reviewed' ? 'text-teal-600' : 'text-amber-600'}>{data.reviewStatus}</span></p>
            {data.reviewComment && <p className="text-sm text-gray-600">{data.reviewComment}</p>}
            {data.reviewedAt && <p className="text-xs text-gray-400 mt-1 mono">{formatDate(data.reviewedAt)}</p>}
          </div>
        )}
      </div>
    </div>
  )
}
