import React from 'react';
import { Star } from 'lucide-react';
import { isAchievementEarned } from '../../utils/progressHelpers';

export default function AchievementCard({ achievement }) {
  const earned = isAchievementEarned(achievement);

  return (
    <div className="flex items-center gap-3 border border-border rounded-lg p-3 bg-surface">
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center ${
          earned ? 'bg-brand-bg text-brand' : 'bg-paper text-text-muted'
        }`}
      >
        <Star size={16} fill={earned ? 'currentColor' : 'none'} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">{achievement.title}</p>
        <p className="text-xs text-text-secondary truncate">{achievement.description}</p>
      </div>
      <span className="text-xs text-text-muted flex-shrink-0">
        {achievement.progress}/{achievement.target}
      </span>
    </div>
  );
}
