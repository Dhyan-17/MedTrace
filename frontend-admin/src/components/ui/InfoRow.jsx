import React from 'react';

/**
 * InfoRow is a horizontal layout element displaying a label and its value.
 * Used for detail sections and lists.
 */
export default function InfoRow({ icon: Icon, label, value, bold = false, valueTone = null }) {
  const toneClasses = {
    violet: 'bg-violet-bg text-violet px-2 py-0.5 rounded font-medium text-xs',
    teal: 'bg-teal-bg text-teal px-2 py-0.5 rounded font-medium text-xs',
    warning: 'bg-warning-bg text-warning px-2 py-0.5 rounded font-medium text-xs',
    neutral: 'bg-neutral-bg text-neutral px-2 py-0.5 rounded font-medium text-xs',
  };

  const resolvedValueClass = valueTone
    ? toneClasses[valueTone] || 'text-text-secondary'
    : bold
    ? 'text-ink font-semibold'
    : 'text-text-secondary font-medium';

  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <div className="flex items-center gap-2 text-text-secondary">
        {Icon && <Icon size={16} className="text-text-muted shrink-0" />}
        <span className={bold ? 'font-semibold text-ink' : 'font-normal'}>{label}</span>
      </div>
      <div className={resolvedValueClass}>
        {value !== undefined && value !== null ? value : '—'}
      </div>
    </div>
  );
}
