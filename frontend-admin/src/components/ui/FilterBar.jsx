import React from 'react';

export default function FilterBar({ children, searchInput }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-border bg-surface rounded-xl">
      <div className="flex flex-wrap items-center gap-3">
        {children}
      </div>
      {searchInput && (
        <div className="flex justify-end w-full sm:w-auto">
          {searchInput}
        </div>
      )}
    </div>
  );
}
