import React from 'react';

/**
 * Custom Dropdown selector using a stylized native select.
 */
export default function Dropdown({ label, options, value, onChange, compact = false }) {
  return (
    <div className="relative inline-block text-left">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`bg-surface border border-border text-text-secondary rounded-lg px-3 focus:outline-none cursor-pointer font-medium transition-colors ${
          compact ? 'py-1 text-xs' : 'py-2 px-3 text-sm'
        }`}
      >
        {label && <option value="all">{label}</option>}
        {options.map((opt) => {
          const isString = typeof opt === 'string';
          const val = isString ? opt : opt.value;
          const lbl = isString ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
    </div>
  );
}
