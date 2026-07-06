import React from 'react';

/**
 * Toggle component is a controlled switch element.
 * Complies with accessibility standards (role="switch", aria-checked).
 */
export default function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange && onChange(!checked)}
      className={`w-10 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 focus:outline-none ${
        checked ? 'bg-ink' : 'bg-border'
      }`}
    >
      <div
        className={`bg-surface w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
