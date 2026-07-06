import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  useStudentDetail,
  useUpdateStudentStatus,
  useUnlockOverride,
  useCooldownOverride,
} from '../api/hooks/useAdminApi'
import { ArrowLeft, Clock, History, Shield, Lock, FileText } from 'lucide-react'
import { formatDate } from '../utils/dateUtils'
import toast from 'react-hot-toast'

export default function StudentDetailPage() {
  const { degree, id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading, error } = useStudentDetail(degree, id)
  const statusMutation = useUpdateStudentStatus(degree, id)
  const unlockMutation = useUnlockOverride(degree, id)
  const cooldownMutation = useCooldownOverride(degree, id)

  const [cooldownVal, setCooldownVal] = useState('')
  const [selectedUnlockSem, setSelectedUnlockSem] = useState(8)

  if (isLoading) return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="skeleton h-8 w-40" />
      <div className="skeleton h-48 w-full rounded-card" />
      <div className="skeleton h-60 w-full rounded-card" />
    </div>
  )

  if (error || !data) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card text-danger-500 bg-danger-50 border-danger-500/20">
        Student not found or error loading details.
      </div>
    </div>
  )

  const { student, unlockHistory, cooldownState } = data

  const handleStatusChange = async (newStatus) => {
    try {
      await statusMutation.mutateAsync(newStatus)
      toast.success(`Student status updated to ${newStatus}`)
    } catch (err) {
      toast.error(err?.message || 'Failed to update status')
    }
  }

  const handleCooldownOverrideSubmit = async (e) => {
    e.preventDefault()
    const days = cooldownVal.trim() === '' ? null : parseInt(cooldownVal, 10)
    if (days !== null && (isNaN(days) || days < 0)) {
      toast.error('Cooldown days must be a non-negative number')
      return
    }
    try {
      await cooldownMutation.mutateAsync(days)
      toast.success(days === null ? 'Cleared cooldown override' : `Set cooldown override to ${days} days`)
      setCooldownVal('')
    } catch (err) {
      toast.error(err?.message || 'Failed to update cooldown')
    }
  }

  const handleForceUnlock = async () => {
    if (student.unlockedSemesters.includes(selectedUnlockSem)) {
      toast.error(`Semester ${selectedUnlockSem} is already unlocked`)
      return
    }
    if (!confirm(`Are you sure you want to force-unlock Semester ${selectedUnlockSem} for ${student.name}?`)) return
    try {
      await unlockMutation.mutateAsync(selectedUnlockSem)
      toast.success(`Semester ${selectedUnlockSem} force-unlocked`)
    } catch (err) {
      toast.error(err?.message || 'Unlock override failed')
    }
  }

  const statusStyles = {
    active: 'badge-teal',
    pending: 'badge-amber',
    suspended: 'badge-red',
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      <button onClick={() => navigate('/students')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors">
        <ArrowLeft size={16} /> Back to Student List
      </button>

      {/* Header and key details */}
      <div className="card flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            {student.name}
            <span className={statusStyles[student.status] || 'badge-gray'}>{student.status}</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">{student.email} • MedID: <span className="mono text-xs">{student.medId}</span></p>
          <div className="flex gap-2.5 mt-2">
            <span className="badge-teal">Current Sem {student.currentSemester}</span>
            <span className="badge-purple">Access: {student.accessMode === 'exam-gated' ? 'Exam-gated' : 'Auto'}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {student.status === 'suspended' ? (
            <button onClick={() => handleStatusChange('active')} className="btn-primary" disabled={statusMutation.isPending}>
              Re-activate Account
            </button>
          ) : (
            <button onClick={() => handleStatusChange('suspended')} className="btn-danger text-xs px-4 py-2" disabled={statusMutation.isPending}>
              Suspend Account
            </button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Force Unlock controls */}
        <div className="card space-y-4 md:col-span-1">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Lock size={16} className="text-purple-500" /> Force Unlock
          </h2>
          <div>
            <label className="label">Target Semester</label>
            <div className="flex gap-2">
              <select
                className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
                value={selectedUnlockSem}
                onChange={e => setSelectedUnlockSem(parseInt(e.target.value, 10))}
              >
                {[7, 8, 9].map(s => (
                  <option key={s} value={s}>Sem {s}</option>
                ))}
              </select>
              <button onClick={handleForceUnlock} disabled={unlockMutation.isPending} className="btn-purple shrink-0 text-xs py-2">
                Force Unlock
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-2">Force-unlock skips all exam conditions and time cooldowns immediately.</p>
          </div>
        </div>

        {/* Cooldown configuration / state */}
        <div className="card space-y-4 md:col-span-2">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Clock size={16} className="text-amber-500" /> Cooldown Controls
          </h2>
          <form onSubmit={handleCooldownOverrideSubmit} className="flex gap-2">
            <div className="flex-1">
              <input
                className="input"
                type="number"
                min="0"
                placeholder={student.cooldownOverrideDays !== null ? `${student.cooldownOverrideDays} days override active` : 'Enter custom cooldown days...'}
                value={cooldownVal}
                onChange={e => setCooldownVal(e.target.value)}
              />
            </div>
            <button type="submit" disabled={cooldownMutation.isPending} className="btn-secondary text-xs px-4">
              Apply
            </button>
            {student.cooldownOverrideDays !== null && (
              <button
                type="button"
                onClick={() => cooldownMutation.mutateAsync(null)}
                className="btn-danger text-xs px-3"
              >
                Clear
              </button>
            )}
          </form>

          {/* Active cooldown states */}
          {cooldownState && cooldownState.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Active Cooldown Queue Status</p>
              <div className="space-y-2">
                {cooldownState.map((q) => (
                  <div key={q.targetSemester} className="p-3 bg-amber-50/50 rounded-lg border border-amber-200/50 text-xs flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-amber-800">Semester {q.targetSemester} Unlock Cooldown</p>
                      <p className="text-gray-500 mt-0.5">Passed on: {formatDate(q.examPassedOn)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-amber-700 text-sm">{q.daysRemaining} days remaining</p>
                      <p className="text-gray-400 mt-0.5">Unlock: {formatDate(q.unlockDate)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Student Document Links */}
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FileText size={16} className="text-teal-500" /> Uploaded Documents
          </h2>
          {student.documents?.length === 0 ? (
            <p className="text-sm text-gray-500">No verification documents uploaded by this student.</p>
          ) : (
            <div className="space-y-2">
              {student.documents?.map((doc) => (
                <div key={doc._id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-800 truncate max-w-[200px]">{doc.label}</p>
                    <p className="text-xs text-gray-400 mono mt-0.5">{formatDate(doc.uploadedAt)}</p>
                  </div>
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-600 font-semibold hover:underline">
                    View Document
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unlock History Logs */}
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <History size={16} className="text-purple-500" /> Semester Unlock Logs
          </h2>
          {unlockHistory?.length === 0 ? (
            <p className="text-sm text-gray-500">No semester unlock events logged yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {unlockHistory?.map((log) => (
                <div key={log._id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex justify-between items-start text-xs">
                  <div>
                    <p className="font-semibold text-gray-800">Semester {log.semesterUnlocked} Unlocked</p>
                    <p className="text-gray-400 mt-0.5 capitalize">Method: {log.method.replace('-', ' ')}</p>
                    {log.triggeredBy && <p className="text-[10px] text-gray-400">By: {log.triggeredBy.name}</p>}
                  </div>
                  <span className="mono text-[10px] text-gray-400 shrink-0">{formatDate(log.unlockedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
