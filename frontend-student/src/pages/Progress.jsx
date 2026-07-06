import React from 'react';
import { useAuth } from '../context/AuthContext';
import ProgressRing from '../components/ui/ProgressRing';
import Badge from '../components/ui/Badge';
import AchievementCard from '../components/progress/AchievementCard';
import { getMilestoneProgress } from '../utils/progressHelpers';
import { milestones, achievements } from '../mock/mockMilestones';
import { CheckCircle2, Clock, Lock, ArrowRight } from 'lucide-react';

function MilestoneIcon({ status }) {
  if (status === 'completed') {
    return <CheckCircle2 size={16} className="text-success flex-shrink-0" />;
  }
  if (status === 'in-progress') {
    return <Clock size={16} className="text-warning flex-shrink-0" />;
  }
  return <Lock size={16} className="text-text-muted flex-shrink-0" />;
}

function milestoneStatusToTone(status) {
  if (status === 'completed') return 'success';
  if (status === 'in-progress') return 'warning';
  return 'neutral';
}

function milestoneStatusLabel(status) {
  if (status === 'completed') return 'Completed';
  if (status === 'in-progress') return 'In Progress';
  return 'Locked';
}

export default function Progress() {
  const { student } = useAuth();
  const currentSemester = student?.currentSemester || 7;
  const { completed: completedMilestones, total: totalMilestones, pct: milestoneProgressPct } = getMilestoneProgress(milestones);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-medium text-ink">My Progress</h1>
        <p className="text-sm text-text-secondary mt-1">Overview of your academic and clinical learning journey.</p>
      </div>

      {/* 3-column row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Semester Progress Card */}
        <div className="bg-surface rounded-xl shadow-sm p-6 flex flex-col items-center justify-center text-center border border-border">
          <p className="text-xs text-text-muted mb-4 uppercase tracking-wider font-semibold">Semester Progress</p>
          <ProgressRing value={milestoneProgressPct} size={120} strokeWidth={10} colorToken="brand" label={`${milestoneProgressPct}%`} />
          <p className="text-sm font-medium mt-6">Semester {currentSemester}</p>
          <p className="text-xs text-text-secondary mt-0.5">Current Progress</p>
          <p className="text-xs text-text-muted mt-4 bg-paper px-3 py-1.5 rounded-full font-medium">
            {completedMilestones} of {totalMilestones} milestones completed
          </p>
        </div>

        {/* Milestone Tracker */}
        <div className="bg-surface rounded-xl shadow-sm p-5 border border-border flex flex-col justify-between min-h-[300px]">
          <div>
            <p className="text-sm font-medium mb-4 text-ink">Milestone Tracker</p>
            <div className="space-y-3">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-center justify-between text-sm py-1">
                  <span className="flex items-center gap-2 min-w-0 pr-2">
                    <MilestoneIcon status={m.status} />
                    <span className={`truncate ${m.status === 'locked' ? 'text-text-muted font-normal' : 'text-ink font-medium'}`}>
                      {m.label}
                    </span>
                  </span>
                  <Badge tone={milestoneStatusToTone(m.status)} label={milestoneStatusLabel(m.status)} />
                </div>
              ))}
            </div>
          </div>
          <a
            href="#"
            className="text-sm text-brand mt-4 inline-flex items-center gap-1 hover:underline self-start"
            onClick={(e) => e.preventDefault()}
          >
            View all milestones <ArrowRight size={14} />
          </a>
        </div>

        {/* Achievements */}
        <div className="bg-surface rounded-xl shadow-sm p-5 border border-border flex flex-col justify-between min-h-[300px]">
          <div>
            <p className="text-sm font-medium mb-4 text-ink">Achievements</p>
            <div className="space-y-3">
              {achievements.map((a) => (
                <AchievementCard key={a.id} achievement={a} />
              ))}
            </div>
          </div>
          <a
            href="#"
            className="text-sm text-brand mt-4 inline-flex items-center gap-1 hover:underline self-start"
            onClick={(e) => e.preventDefault()}
          >
            View all achievements <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
