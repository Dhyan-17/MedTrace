import React from 'react';

export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="card empty-state flex flex-col items-center justify-center text-center p-8">
      {Icon && <Icon size={36} className="text-text-muted mb-3" />}
      <p className="text-base font-medium text-ink">{title}</p>
      <p className="text-sm text-text-secondary mt-1 max-w-sm">{description}</p>
    </div>
  );
}
