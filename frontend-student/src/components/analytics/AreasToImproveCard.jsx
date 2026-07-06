import React from 'react';

/**
 * AreasToImproveCard renders a ranked list of subjects/systems with progress indicators.
 */
export default function AreasToImproveCard({ items }) {
  return (
    <div className="bg-surface border border-border rounded-xl shadow-sm p-5 flex flex-col justify-between">
      <div>
        <p className="text-sm font-medium mb-4 text-ink">Areas to Improve</p>
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.system}>
              <div className="flex items-center justify-between text-xs mb-1.5 font-normal">
                <span className="text-ink">{item.system}</span>
                <span className="text-text-secondary">{item.score}%</span>
              </div>
              <div className="h-1.5 bg-paper rounded-full overflow-hidden border border-border/40">
                <div
                  className="h-full bg-warning rounded-full transition-all duration-300"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="text-[10px] text-text-muted mt-6">
        * Based on current clinical scores and study-habit metrics.
      </div>
    </div>
  );
}
