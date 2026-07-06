export const COLOR_TOKENS = {
  ink: '#10161A',
  'ink-soft': '#1B2329',
  paper: '#F6F7F4',
  surface: '#FFFFFF',
  border: '#E2E4DE',
  'text-secondary': '#5B635F',
  'text-muted': '#8B928C',

  teal: '#0F6E56',
  violet: '#534AB7',

  success: '#0F6E56',
  warning: '#854F0B',
  neutral: '#5B635F',

  mbbs: '#185FA5',
  bams: '#3B6D11',
  bhms: '#993556',
};

export function getColorValue(token) {
  return COLOR_TOKENS[token] || '#5B635F';
}
