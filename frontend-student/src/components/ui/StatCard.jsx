import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const ICON_COLOR_CLASSES = {
  brand: 'bg-brand-bg text-brand',
  teal: 'bg-teal-bg text-teal',
  violet: 'bg-violet-bg text-violet',
  simulated: 'bg-simulated-bg text-simulated',
  guided: 'bg-guided-bg text-guided',
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  neutral: 'bg-neutral-bg text-neutral',

  // compatibility
  mbbs: 'bg-simulated-bg text-simulated',
  bams: 'bg-guided-bg text-guided',
  bhms: 'bg-warning-bg text-warning',
};

export default function StatCard({
  label,
  value,
  trend,
  icon: Icon,
  iconColorToken = 'brand',
  visual = null,
  visualPosition = 'right',
}) {
  const iconColor = ICON_COLOR_CLASSES[iconColorToken] || ICON_COLOR_CLASSES.brand;

  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 flex-1">
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">{label}</p>
          {value && <h3 className="text-2xl font-medium text-ink leading-tight">{value}</h3>}
          {visual && visualPosition === 'bottom' && (
            <div className="pt-2 w-full">{visual}</div>
          )}
        </div>
        {visual && visualPosition === 'right' && (
          <div className="shrink-0">{visual}</div>
        )}
        {!visual && Icon && (
          <div className={`p-3 rounded-xl ${iconColor} shrink-0`}>
            <Icon size={20} />
          </div>
        )}
      </div>

      {trend && (
        <div className="flex items-center gap-1 mt-4">
          {trend.direction === 'up' && <ArrowUpRight size={14} className="text-success" />}
          {trend.direction === 'down' && <ArrowDownRight size={14} className="text-warning" />}
          {trend.direction === 'neutral' && <Minus size={14} className="text-text-muted" />}
          <span className={`text-xs font-medium ${
            trend.direction === 'up' ? 'text-success' :
            trend.direction === 'down' ? 'text-warning' : 'text-text-muted'
          }`}>
            {trend.text}
          </span>
        </div>
      )}
    </div>
  );
}
