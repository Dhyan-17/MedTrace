import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function ResourceCard({ icon: Icon, title, description, onClick }) {
  return (
    <div
      onClick={onClick}
      className="group card flex items-center justify-between p-5 border border-border hover:border-brand-soft hover:shadow-card-hover transition-all cursor-pointer"
    >
      <div className="flex items-center gap-4">
        {/* Icon wrapper */}
        <div className="p-3 rounded-xl bg-brand-bg text-brand shrink-0">
          {Icon && <Icon size={20} />}
        </div>
        {/* Metadata */}
        <div className="space-y-0.5">
          <h4 className="text-sm font-medium text-ink leading-snug">{title}</h4>
          <p className="text-xs text-text-secondary leading-normal">{description}</p>
        </div>
      </div>

      {/* Trailing arrow icon display on hover */}
      <div className="text-brand opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all shrink-0">
        <ArrowRight size={18} />
      </div>
    </div>
  );
}
