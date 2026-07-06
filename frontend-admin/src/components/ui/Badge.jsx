import React from 'react';

export default function Badge({ label, tone = 'neutral' }) {
  const toneClasses = {
    success: 'bg-success-bg text-success',
    warning: 'bg-warning-bg text-warning',
    neutral: 'bg-neutral-bg text-neutral',
    mbbs: 'bg-mbbs-bg text-mbbs',
    bams: 'bg-bams-bg text-bams',
    bhms: 'bg-bhms-bg text-bhms',
    violet: 'bg-violet-bg text-violet',
    teal: 'bg-teal-bg text-teal',
  };

  const styleClass = toneClasses[tone] || 'bg-neutral-bg text-neutral';

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styleClass}`}>
      {label}
    </span>
  );
}
