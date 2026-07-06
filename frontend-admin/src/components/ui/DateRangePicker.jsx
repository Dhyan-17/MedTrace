import React, { useState, useEffect, useRef } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

export default function DateRangePicker({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const presets = ['Last 7 days', 'Last 30 days', 'This month', 'Custom range'];

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-ink hover:bg-paper transition-colors"
      >
        <Calendar size={16} className="text-text-secondary" />
        <span>{value}</span>
        <ChevronDown size={14} className="text-text-muted" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-48 bg-surface border border-border shadow-lg rounded-md z-20 py-1 origin-top-right">
          {presets.map((preset) => (
            <button
              key={preset}
              onClick={() => {
                onChange(preset);
                setIsOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs font-medium text-text-secondary hover:bg-paper hover:text-ink transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
