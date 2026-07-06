import React from 'react';
import { Check } from 'lucide-react';

export default function ProgressStepper({ steps }) {
  return (
    <div className="flex items-center w-full justify-between gap-4 py-4">
      {steps.map((step, idx) => {
        const isCompleted = step.status === 'completed';
        const isCurrent = step.status === 'current';
        const isLocked = step.status === 'locked';

        const circleBg = isCompleted
          ? 'bg-teal text-white'
          : isCurrent
          ? 'bg-ink text-white'
          : 'bg-surface border-2 border-border text-text-muted';

        return (
          <div key={idx} className="flex-1 flex flex-col items-center relative">
            {/* Connection line */}
            {idx > 0 && (
              <div
                className={`absolute right-[50%] top-4 -translate-y-1/2 w-[calc(100%-2rem)] h-0.5 z-0 ${
                  steps[idx - 1].status === 'completed' ? 'bg-teal' : 'bg-border'
                }`}
              />
            )}

            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs z-10 font-medium ${circleBg}`}>
              {isCompleted ? <Check size={14} /> : idx + 7}
            </div>

            <div className="text-center mt-2.5">
              <p className="text-xs font-medium text-ink">{step.label}</p>
              {step.sublabel && (
                <p className="text-[10px] text-text-secondary mt-0.5">{step.sublabel}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
