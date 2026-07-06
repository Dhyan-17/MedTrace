import React from 'react';

/**
 * ProfileStat component displays a label and its value in a stacked layout.
 * Supports string, number or custom React nodes as the value.
 */
export default function ProfileStat({ label, value }) {
  return (
    <div className="flex flex-col space-y-1">
      <span className="text-xs text-text-secondary font-medium tracking-wide uppercase">
        {label}
      </span>
      <div className="text-sm font-semibold text-ink">
        {value !== undefined && value !== null ? value : '—'}
      </div>
    </div>
  );
}
