import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCreatePracticeCase } from '../api/hooks/useStudentApi'
import { useAuth } from '../context/AuthContext'
import { TERMINOLOGY } from '../constants/degrees'
import toast from 'react-hot-toast'

const TYPE_INFO = {
  simulated_case: { label: 'Simulated Case', desc: 'Describe a simulated patient scenario and your clinical reasoning.' },
  case_discussion_log: { label: 'Case Discussion Log', desc: 'Document a case you discussed with peers or faculty.' },
  guided_template: { label: 'Guided Template', desc: 'Follow a structured format.' },
}

export default function PracticeNewPage() {
  const { type } = useParams()
  const navigate = useNavigate()
  const createMutation = useCreatePracticeCase()
  const { user } = useAuth()

  const degree = user?.degree?.toLowerCase() || 'mbbs'
  const terms = TERMINOLOGY[degree] || TERMINOLOGY.mbbs
  const categoriesList = terms.categories

  const isGuided = type === 'guided_template'
  const info = TYPE_INFO[type] || TYPE_INFO.simulated_case

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(categoriesList[0])
  const [freeText, setFreeText] = useState('')
  const [guided, setGuided] = useState({ historyTaking: '', examinationFindings: '', differentialDiagnosis: '' })

  // Keep category in sync with loaded degree config
  useEffect(() => {
    if (categoriesList && categoriesList.length > 0) {
      setCategory(categoriesList[0])
    }
  }, [categoriesList])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) { toast.error('Title is required'); return }
    if (isGuided && !guided.historyTaking && !guided.examinationFindings && !guided.differentialDiagnosis) {
      toast.error('Fill at least one guided field'); return
    }

    try {
      await createMutation.mutateAsync({
        type,
        caseCategory: category,
        title: title.trim(),
        ...(isGuided ? { guidedFields: guided } : { freeText }),
      })
      toast.success('Practice case created!')
      navigate('/case-log/practice')
    } catch (err) {
      if (err?.code === 'PRACTICE_MODE_CLOSED') {
        toast.error('Practice Mode is closed. You\'re now on the Real Case Log (Semester 8/9).')
        navigate('/case-log')
      } else {
        toast.error(err?.message || 'Failed to create case')
      }
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-8 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="mb-6">
        <div className="inline-flex px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-600 text-xs font-semibold mb-2">
          Practice Mode
        </div>
        <h1 className="text-2xl font-bold text-gray-800">{isGuided ? terms.differentialDiagnosis?.split(' ')[0] + ' ' + info.label : info.label}</h1>
        <p className="text-gray-500 text-sm mt-1">{info.desc}</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        {/* Title */}
        <div>
          <label className="label">Case Title</label>
          <input className="input" placeholder="e.g. Chest pain in young adult" value={title}
            onChange={e => setTitle(e.target.value)} />
        </div>

        {/* Category */}
        <div>
          <label className="label">Case Category</label>
          <div className="flex flex-wrap gap-2">
            {categoriesList.map(cat => (
              <button key={cat} type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  category === cat ? 'bg-purple-500 text-white border-purple-500' : 'border-gray-200 text-gray-600 hover:border-purple-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {isGuided ? (
          ['historyTaking', 'examinationFindings', 'differentialDiagnosis'].map(field => (
            <div key={field}>
              <label className="label">{terms[field]}</label>
              <textarea className="input min-h-[100px] resize-y" placeholder={`Enter details...`}
                value={guided[field]}
                onChange={e => setGuided(p => ({ ...p, [field]: e.target.value }))} />
            </div>
          ))
        ) : (
          <div>
            <label className="label">Case Description</label>
            <textarea className="input min-h-[200px] resize-y"
              placeholder="Describe the case in detail — presentation, reasoning, learnings..."
              value={freeText} onChange={e => setFreeText(e.target.value)} />
          </div>
        )}

        <div className="flex gap-3 pt-2 justify-end">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={createMutation.isPending} className="btn-purple">
            {createMutation.isPending ? 'Saving...' : 'Save Case'}
          </button>
        </div>
      </form>
    </div>
  )
}
