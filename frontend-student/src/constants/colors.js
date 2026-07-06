// Mapped brand color palette for charts/Recharts
export const chartColors = {
  brand: '#1B7A4D',
  soft: '#2EA36E',
  bg: '#E6F4EC',
  ink: '#14181A',
  textSecondary: '#5F655F',
  textMuted: '#8D938C',
  simulated: '#185FA5',
  guided: '#7C3AAD',
  success: '#1B7A4D',
  info: '#185FA5',
  warning: '#B4690E',
  neutral: '#5F655F',
};

export function getColorValue(token) {
  return chartColors[token] || '#5F655F';
}
