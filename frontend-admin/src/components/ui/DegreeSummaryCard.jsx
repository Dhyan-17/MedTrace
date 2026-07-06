import React from 'react';

function MiniStat({ label, value }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-wider text-text-secondary">{label}</span>
      <span className="text-sm font-medium text-ink mt-0.5">{value}</span>
    </div>
  );
}

export default function DegreeSummaryCard({
  degree,
  label,
  studentsCount,
  activeCount,
  caseLogsCount,
}) {
  const pct = studentsCount > 0 ? ((activeCount / studentsCount) * 100).toFixed(1) : '0.0';

  const dotColors = {
    mbbs: 'bg-mbbs',
    bams: 'bg-bams',
    bhms: 'bg-bhms',
  };

  const bgProgressColors = {
    mbbs: 'bg-mbbs',
    bams: 'bg-bams',
    bhms: 'bg-bhms',
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between min-h-[160px]">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className={`w-2.5 h-2.5 rounded-full ${dotColors[degree] || 'bg-text-muted'}`} />
          <span className="text-sm font-medium text-ink">{label}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <MiniStat label="Students" value={studentsCount} />
          <MiniStat label="Active" value={activeCount} />
          <MiniStat label="Case Logs" value={caseLogsCount} />
        </div>
      </div>
      <div>
        <div className="h-1.5 bg-paper rounded-full overflow-hidden">
          <div className={`h-full ${bgProgressColors[degree] || 'bg-text-muted'}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-text-secondary mt-1">{pct}% active</p>
      </div>
    </div>
  );
}
