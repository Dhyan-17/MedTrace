import React from 'react';
import EmptyState from './EmptyState';
import { AlertCircle } from 'lucide-react';

export default function DataTable({
  columns,
  rows,
  onRowClick = null,
  emptyMessage = 'No data available',
  rowActions = null,
}) {
  if (!rows || rows.length === 0) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="No results found"
        description={emptyMessage}
      />
    );
  }

  return (
    <div className="overflow-x-auto w-full border border-border rounded-xl bg-surface">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-paper border-b border-border">
            {columns.map((col) => {
              const alignClass =
                col.align === 'right'
                  ? 'text-right'
                  : col.align === 'center'
                  ? 'text-center'
                  : 'text-left';
              return (
                <th
                  key={col.key}
                  scope="col"
                  style={{ width: col.width || 'auto' }}
                  className={`px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider ${alignClass}`}
                >
                  {col.label}
                </th>
              );
            })}
            {rowActions && <th scope="col" className="w-10 bg-paper border-b border-border" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, idx) => (
            <tr
              key={row.id || row._id || idx}
              onClick={() => onRowClick && onRowClick(row)}
              className={`transition-colors hover:bg-paper/40 ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {columns.map((col) => {
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left';
                return (
                  <td key={col.key} className={`px-4 py-3 text-sm text-text-secondary ${alignClass}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                );
              })}
              {rowActions && (
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  {rowActions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
