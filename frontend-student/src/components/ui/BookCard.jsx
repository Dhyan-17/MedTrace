import React from 'react';
import Badge from './Badge';

const COVER_STYLES = {
  blue: 'bg-simulated-bg text-simulated border-simulated/10',
  purple: 'bg-guided-bg text-guided border-guided/10',
  green: 'bg-brand-bg text-brand border-brand/10',
  amber: 'bg-warning-bg text-warning border-warning/10',
  red: 'bg-[#FEEAEA] text-[#B3261E] border-[#B3261E]/10',
};

export default function BookCard({ coverColor = 'blue', title, subject, progress = 0, onClick }) {
  const coverClass = COVER_STYLES[coverColor] || COVER_STYLES.blue;

  let badgeTone = 'neutral';
  if (coverColor === 'blue') badgeTone = 'simulated';
  if (coverColor === 'purple') badgeTone = 'guided';
  if (coverColor === 'green') badgeTone = 'brand';
  if (coverColor === 'amber') badgeTone = 'warning';

  return (
    <div
      onClick={onClick}
      className="card flex flex-col p-5 border border-border hover:shadow-card-hover hover:border-brand-soft transition-all cursor-pointer select-none"
    >
      {/* Cover block */}
      <div className={`w-full h-36 rounded-lg flex items-center justify-center p-3 text-center border font-medium text-xs leading-snug mb-3 select-none ${coverClass}`}>
        <span className="line-clamp-3">{title}</span>
      </div>

      {/* Info */}
      <div className="flex-1 flex flex-col justify-between space-y-2">
        <div className="space-y-1">
          <div className="mb-1">
            <Badge tone={badgeTone} label={subject} />
          </div>
          <h4 className="text-sm font-medium text-ink line-clamp-2 leading-snug">{title}</h4>
        </div>

        {/* Progress bar */}
        <div className="space-y-1 pt-2">
          <div className="flex items-center justify-between text-[10px] text-text-secondary font-medium">
            <span>Reading Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-paper rounded-full overflow-hidden border border-border/55">
            <div
              className="h-full bg-brand rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
