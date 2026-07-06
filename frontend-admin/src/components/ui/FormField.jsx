import React from 'react';

/**
 * FormField is a stacked label and text/email input element.
 */
export default function FormField({ label, value, onChange, type = 'text', disabled = false }) {
  return (
    <div className="flex flex-col space-y-1">
      <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="input"
      />
    </div>
  );
}
