/**
 * Helper to group discussions by author name and count them for leaderboard sorting.
 */
export function getTopContributors(discussions, count = 5) {
  if (!discussions || discussions.length === 0) return [];
  const counts = {};
  discussions.forEach((d) => {
    counts[d.authorName] = (counts[d.authorName] || 0) + 1;
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([name, postCount]) => ({ name, postCount }));
}

/**
 * Helper to extract the most frequently tagged body systems.
 */
export function getTrendingSystems(discussions, count = 5) {
  if (!discussions || discussions.length === 0) return [];
  const counts = {};
  discussions.forEach((d) => {
    if (d.system) {
      counts[d.system] = (counts[d.system] || 0) + 1;
    }
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([system]) => system);
}
