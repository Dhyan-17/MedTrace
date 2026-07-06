import React from 'react';

export default function MiniMetric({ label, value, sublabel = null, tone = null }) {
  const toneClasses = {
    warning: 'text-warning',
    neutral: 'text-text-muted',
  };

  const valColorClass = tone ? toneClasses[tone] : 'text-ink';

  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-wider text-text-secondary">{label}</span>
      <div className="flex items-baseline gap-1 mt-0.5">
        <span className={`text-lg font-medium ${valColorClass}`}>{value}</span>
        {sublabel && (
          <span className="text-[10px] text-text-muted">({sublabel})</span>
        )}
      </div>
    </div>
  );
}
