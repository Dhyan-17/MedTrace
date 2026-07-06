import React from 'react';

export default function StatCard({
  label,
  value,
  trend = null,
  icon: Icon = null,
  iconColorToken = null,
}) {
  const bgClasses = {
    teal: 'bg-teal-bg text-teal',
    violet: 'bg-violet-bg text-violet',
    mbbs: 'bg-mbbs-bg text-mbbs',
    bams: 'bg-bams-bg text-bams',
    bhms: 'bg-bhms-bg text-bhms',
    success: 'bg-success-bg text-success',
    warning: 'bg-warning-bg text-warning',
    neutral: 'bg-neutral-bg text-neutral',
  };

  const colorClass = iconColorToken ? bgClasses[iconColorToken] : 'bg-neutral-bg text-neutral';

  return (
    <div className="card flex flex-col justify-between min-h-[140px]">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="text-2xl font-medium text-ink">{value}</p>
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg ${colorClass}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 text-xs">
          <span className={
            trend.direction === 'up'
              ? 'text-success'
              : trend.direction === 'down'
              ? 'text-warning'
              : 'text-text-secondary'
          }>
            {trend.text}
          </span>
        </div>
      )}
    </div>
  );
}
