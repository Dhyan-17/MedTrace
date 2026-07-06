/**
 * Returns the book type/category that has the highest cumulative download count.
 */
export function getMostDownloadedCategory(mockBooks) {
  if (!Array.isArray(mockBooks) || mockBooks.length === 0) return '—';
  
  const totals = {};
  mockBooks.forEach((b) => {
    totals[b.type] = (totals[b.type] || 0) + b.downloads;
  });

  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] ?? '—';
}
