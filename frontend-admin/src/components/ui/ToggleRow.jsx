import React from 'react';
import Toggle from './Toggle';

/**
 * ToggleRow displays a configuration option with a text title, detailed description,
 * and a side-aligned controlled Toggle switch.
 */
export default function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-border/40 last:border-b-0">
      <div className="space-y-0.5 max-w-[80%] pr-4">
        <p className="text-sm font-medium text-ink">{label}</p>
        {description && (
          <p className="text-xs text-text-secondary leading-relaxed">{description}</p>
        )}
      </div>
      <div className="shrink-0 pt-0.5">
        <Toggle checked={checked} onChange={onChange} />
      </div>
    </div>
  );
}
