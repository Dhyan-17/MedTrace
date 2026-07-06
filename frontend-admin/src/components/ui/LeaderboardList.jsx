import React from 'react';
import Badge from './Badge';

export default function LeaderboardList({ items }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.rank} className="flex items-center justify-between text-sm py-1 border-b border-border last:border-b-0">
          <div className="flex items-center gap-3">
            <span className="w-5 text-center text-text-secondary font-medium text-xs">{item.rank}</span>
            <div className="flex items-center gap-2">
              <span className="font-medium text-ink">{item.name}</span>
              <Badge label={item.degree.toUpperCase()} tone={item.degree} />
            </div>
          </div>
          <div className="text-sm font-medium text-ink">
            {item.caseLogsCount} logs
          </div>
        </div>
      ))}
    </div>
  );
}
