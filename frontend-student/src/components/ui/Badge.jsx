import React from 'react';

const TONE_CLASSES = {
  brand: 'text-brand bg-brand-bg border-brand/20',
  teal: 'text-teal bg-teal-bg border-teal/20',
  violet: 'text-violet bg-violet-bg border-violet/20',
  simulated: 'text-simulated bg-simulated-bg border-simulated/20',
  guided: 'text-guided bg-guided-bg border-guided/20',
  success: 'text-success bg-success-bg border-success/20',
  info: 'text-info bg-info-bg border-info/20',
  warning: 'text-warning bg-warning-bg border-warning/20',
  neutral: 'text-neutral bg-neutral-bg border-neutral/20',

  // compatibility
  mbbs: 'text-simulated bg-simulated-bg border-simulated/20',
  bams: 'text-guided bg-guided-bg border-guided/20',
  bhms: 'text-warning bg-warning-bg border-warning/20',
};

export default function Badge({ label, tone = 'neutral' }) {
  const classes = TONE_CLASSES[tone] || TONE_CLASSES.neutral;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${classes}`}>
      {label}
    </span>
  );
}
