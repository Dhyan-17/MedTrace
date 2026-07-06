/**
 * Time-of-day greeting computed from a UTC offset.
 * Accepts a timezone offset in minutes (e.g. +330 for IST = UTC+5:30).
 * Falls back to server local time if no offset is provided.
 *
 * @param {number|undefined} tzOffsetMinutes - client's UTC offset in minutes
 * @returns {'Good Morning' | 'Good Afternoon' | 'Good Evening' | 'Good Night'}
 */
function getGreeting(tzOffsetMinutes) {
  let hour;

  if (tzOffsetMinutes !== undefined && !isNaN(tzOffsetMinutes)) {
    // Convert server UTC time to client local time
    const utcMs = new Date().getTime() + new Date().getTimezoneOffset() * 60 * 1000;
    const localMs = utcMs + tzOffsetMinutes * 60 * 1000;
    hour = new Date(localMs).getHours();
  } else {
    hour = new Date().getHours();
  }

  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 21) return 'Good Evening';
  return 'Good Night';
}

module.exports = { getGreeting };
