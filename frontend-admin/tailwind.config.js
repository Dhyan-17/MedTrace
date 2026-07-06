/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10161A',            // sidebar/dark elements, primary text
        'ink-soft': '#1B2329',
        paper: '#F6F7F4',          // page background
        surface: '#FFFFFF',        // card/table background
        border: '#E2E4DE',
        'text-secondary': '#5B635F',
        'text-muted': '#8B928C',

        // Semantic — Case Log modes (carried over from student-facing spec)
        teal: { DEFAULT: '#0F6E56', bg: '#E1F5EE' },      // Real Case Log (Sem 8 & 9)
        violet: { DEFAULT: '#534AB7', bg: '#EEEDFE' },    // Practice Mode (Sem 7)

        // Semantic — status badges
        success: { DEFAULT: '#0F6E56', bg: '#E1F5EE' },   // Active
        warning: { DEFAULT: '#854F0B', bg: '#FAEEDA' },   // On Cooldown
        neutral: { DEFAULT: '#5B635F', bg: '#EFF0EC' },   // Inactive / Locked

        // Degree tag colors (used for small badges next to student names, chart series)
        mbbs: { DEFAULT: '#185FA5', bg: '#E6F1FB' },
        bams: { DEFAULT: '#3B6D11', bg: '#EAF3DE' },
        bhms: { DEFAULT: '#993556', bg: '#FBEAF0' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      borderRadius: {
        card: '10px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-in': 'slideIn 0.25s ease-out',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideIn: { '0%': { transform: 'translateY(-8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        shimmer: { '0%': { backgroundPosition: '-1000px 0' }, '100%': { backgroundPosition: '1000px 0' } },
      },
    },
  },
  plugins: [],
}
