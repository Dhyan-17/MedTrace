import React, { useEffect, useRef } from 'react';
import { X, Search } from 'lucide-react';

export default function GlobalSearch({ isOpen, onClose }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    function handleEscape(e) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (overlayRef.current === e.target) onClose();
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/40 animate-fade-in"
    >
      <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-lg overflow-hidden">
        {/* Input cluster */}
        <div className="flex items-center px-4 py-3 border-b border-border gap-3 bg-surface">
          <Search size={18} className="text-text-muted" />
          <input
            type="text"
            className="w-full bg-transparent text-sm text-ink placeholder:text-text-muted focus:outline-none"
            placeholder="Search across cases, books, and resources..."
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-paper text-text-secondary hover:text-ink transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Placeholder Results info */}
        <div className="p-8 text-center text-xs text-text-secondary leading-relaxed bg-paper/30">
          <p className="font-medium text-ink">Global Search</p>
          <p className="mt-1">Search results across cases, books, and resources will appear here soon.</p>
        </div>
      </div>
    </div>
  );
}
