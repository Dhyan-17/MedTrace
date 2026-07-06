import React from 'react';
import { Clock, FileCheck } from 'lucide-react';
import Toggle from '../ui/Toggle';
import Badge from '../ui/Badge';

/**
 * UnlockRuleCard displays dynamic unlock configuration rules (auto vs exam gated)
 * with descriptive information and an administrative toggle switch.
 */
export default function UnlockRuleCard({
  fromSemester,
  toSemester,
  ruleType,
  description,
  cooldownLabel,
  isActive,
  onToggle,
  scopeNote,
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          {ruleType === 'auto' ? (
            <Clock size={16} className="text-mbbs" />
          ) : (
            <FileCheck size={16} className="text-warning" />
          )}
          <p className="font-semibold text-sm text-ink">
            Sem {fromSemester} → Sem {toSemester}
          </p>
        </div>
        <Toggle checked={isActive} onChange={onToggle} />
      </div>
      
      <Badge
        tone={ruleType === 'auto' ? 'success' : 'warning'}
        label={ruleType === 'auto' ? 'Auto Unlock (Time-based)' : 'Exam Gated + Cooldown'}
      />
      
      <p className="text-sm text-text-secondary mt-3 leading-relaxed min-h-[40px]">
        {description}
      </p>
      
      <div className="border-t border-border mt-4 pt-3 flex items-center justify-between text-sm">
        <span className="text-text-secondary font-medium">Cooldown</span>
        <span className="font-semibold text-ink">{cooldownLabel}</span>
      </div>
      
      <p className="text-xs text-text-muted mt-2 italic">
        {scopeNote}
      </p>
    </div>
  );
}
