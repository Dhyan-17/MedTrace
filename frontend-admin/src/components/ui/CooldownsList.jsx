import React from 'react';
import Badge from './Badge';

export default function CooldownsList({ items }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="flex items-center justify-between text-sm py-1 border-b border-border last:border-b-0">
          <div className="flex items-center gap-2">
            <Badge label={item.degree.toUpperCase()} tone={item.degree} />
            <span className="font-medium text-ink">{item.semesterLabel}</span>
            <span className="text-xs text-text-secondary">({item.studentCount} students)</span>
          </div>
          <div className="text-xs text-text-secondary font-medium">
            in {item.daysRemaining} days
          </div>
        </div>
      ))}
    </div>
  );
}
