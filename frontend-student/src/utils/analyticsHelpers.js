/**
 * Utility to sort system performance metrics and return the lowest-scoring systems.
 */
export function getAreasToImprove(performanceData, count = 2) {
  if (!performanceData || performanceData.length === 0) return [];
  return [...performanceData]
    .sort((a, b) => a.score - b.score)
    .slice(0, count)
    .map((item) => ({ system: item.system, score: item.score }));
}
