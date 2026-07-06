import React from 'react';

/**
 * TabList component displays underline-style tab navigation.
 * Standardized across the admin application.
 */
export default function TabList({ tabs, activeTab, onChange }) {
  return (
    <div className="flex gap-6 text-sm overflow-x-auto scrollbar-none">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            onClick={() => onChange(tab)}
            className={`pb-3 text-sm font-medium transition-all border-b-2 -mb-[1px] ${
              isActive
                ? 'text-ink border-ink font-semibold'
                : 'text-text-secondary hover:text-ink border-transparent'
            }`}
            style={{ outline: 'none' }}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
