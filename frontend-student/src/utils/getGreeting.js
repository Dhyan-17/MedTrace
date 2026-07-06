/**
 * Utility returning "Good morning" / "Good afternoon" / "Good evening"
 * based on the current client hour.
 */
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
