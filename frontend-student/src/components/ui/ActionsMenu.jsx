import React, { useState, useEffect, useRef } from 'react';
import { MoreVertical } from 'lucide-react';

export default function ActionsMenu({ actions }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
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
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 rounded-md hover:bg-paper text-text-secondary hover:text-ink transition-colors"
        aria-label="Actions"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-44 rounded-md bg-surface border border-border shadow-lg z-50 py-1 origin-top-right">
          {actions.map((act, index) => {
            const Icon = act.icon;
            const isDanger = act.tone === 'danger';
            const isDisabled = act.disabled;
            return (
              <button
                key={index}
                disabled={isDisabled}
                onClick={() => {
                  if (isDisabled) return;
                  act.onClick();
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors text-left ${
                  isDisabled
                    ? 'opacity-40 cursor-not-allowed text-text-muted bg-transparent'
                    : isDanger
                    ? 'text-warning hover:bg-warning-bg/40'
                    : 'text-text-secondary hover:bg-paper hover:text-ink'
                }`}
              >
                {Icon && <Icon size={14} />}
                {act.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
