/**
 * Maps a case log status string to the corresponding Badge component tone.
 */
export function statusToBadgeTone(status) {
  if (!status) return 'neutral';
  const s = status.toLowerCase();
  if (s === 'completed' || s === 'active') return 'success';
  if (s === 'reviewed') return 'info';
  if (s === 'in progress' || s === 'pending review') return 'warning';
  return 'neutral';
}
