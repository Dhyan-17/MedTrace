import { useState, useEffect } from 'react'
import { useSettings, useUpdateSettings, useCooldownQueue } from '../api/hooks/useAdminApi'
import { Settings, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDate } from '../utils/dateUtils'
import toast from 'react-hot-toast'

export default function UnlockPage() {
  const { data: settings, isLoading: settingsLoading } = useSettings()
  const { data: queue, isLoading: queueLoading } = useCooldownQueue()
  const updateSettingsMutation = useUpdateSettings()

  const [cooldownInput, setCooldownInput] = useState('')
  const [intervalInput, setIntervalInput] = useState('')

  useEffect(() => {
    if (settings) {
      setCooldownInput(String(settings.defaultCooldownDays))
      setIntervalInput(String(settings.unlockIntervalMonths))
    }
  }, [settings])

  const handleSubmitSettings = async (e) => {
    e.preventDefault()
    const defaultCooldownDays = parseInt(cooldownInput, 10)
    const unlockIntervalMonths = parseInt(intervalInput, 10)

    if (isNaN(defaultCooldownDays) || defaultCooldownDays < 0) {
      toast.error('Default cooldown days must be a non-negative number')
      return
    }
    if (isNaN(unlockIntervalMonths) || unlockIntervalMonths < 1) {
      toast.error('Unlock interval months must be at least 1')
      return
    }

    try {
      await updateSettingsMutation.mutateAsync({ defaultCooldownDays, unlockIntervalMonths })
      toast.success('System settings updated successfully')
    } catch {
      toast.error('Failed to update system settings')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Unlock Settings & Queue</h1>
        <p className="page-subtitle">Configure automated semester gating parameters and monitor students in cooldown</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Settings Form */}
        <div className="card space-y-4 md:col-span-1 h-fit">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Settings size={18} className="text-purple-600" /> Unlock Rules
          </h2>
          {settingsLoading ? (
            <div className="space-y-3">
              <div className="skeleton h-10 w-full" />
              <div className="skeleton h-10 w-full" />
            </div>
          ) : (
            <form onSubmit={handleSubmitSettings} className="space-y-4">
              <div>
                <label className="label">Default Cooldown (Days)</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={cooldownInput}
                  onChange={e => setCooldownInput(e.target.value)}
                />
                <p className="text-[10px] text-gray-400 mt-1">Applies to exam-gated student passes to unlock Semesters 8 & 9.</p>
              </div>
              <div>
                <label className="label">Auto Unlock Interval (Months)</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  value={intervalInput}
                  onChange={e => setIntervalInput(e.target.value)}
                />
                <p className="text-[10px] text-gray-400 mt-1">Months elapsed between unlocks in auto access mode.</p>
              </div>
              <button
                type="submit"
                disabled={updateSettingsMutation.isPending}
                className="btn-purple w-full text-xs font-semibold py-2.5"
              >
                {updateSettingsMutation.isPending ? 'Updating...' : 'Update Settings'}
              </button>
            </form>
          )}
        </div>

        {/* Cooldown Queue */}
        <div className="card md:col-span-2 space-y-4">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Clock size={18} className="text-amber-500" /> Active Cooldown Queue
          </h2>
          {queueLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-14 w-full" />)}
            </div>
          ) : !queue || queue.length === 0 ? (
            <div className="empty-state">
              <Clock size={36} className="text-gray-300 mb-2" />
              <p className="text-sm text-gray-400 font-medium">Cooldown queue is currently empty</p>
              <p className="text-xs text-gray-400 mt-0.5">No exam-gated students are waiting in cooldown cycles</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {queue.map(item => (
                <div key={`${item.studentId}-${item.targetSemester}`} className="p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-amber-200 transition-colors flex items-center justify-between text-xs">
                  <div>
                    <Link to={`/students/${item.degree}/${item.studentId}`} className="font-bold text-gray-800 hover:text-purple-600 transition-colors flex items-center gap-1.5">
                      {item.studentName}
                      <span className="mono font-semibold text-[10px] text-gray-400">{item.medId}</span>
                    </Link>
                    <p className="text-gray-500 mt-0.5">Target Sem: <strong>{item.targetSemester}</strong> • Pass date: {formatDate(item.examPassedOn)}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="badge-amber font-bold text-xs">{item.daysRemaining} days left</span>
                    <p className="text-[10px] text-gray-400">Unlock: {formatDate(item.unlockDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
