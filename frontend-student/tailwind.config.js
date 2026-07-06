/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14181A',
        paper: '#FAFAF8',           // slightly warmer than the admin panel's paper — softer, more premium
        surface: '#FFFFFF',
        border: '#E7E8E3',
        'text-secondary': '#5F655F',
        'text-muted': '#8D938C',

        brand: { DEFAULT: '#1B7A4D', bg: '#E6F4EC' },   // primary green accent — used for CTAs, active states, progress rings

        // Case Log access mode (carried over from backend spec)
        teal: { DEFAULT: '#0F6E56', bg: '#E1F5EE' },     // Real Case Log (Sem 8 & 9)
        violet: { DEFAULT: '#534AB7', bg: '#EEEDFE' },   // Practice Mode (Sem 7)

        // Case type tags (new, from the approved Cases page design)
        simulated: { DEFAULT: '#185FA5', bg: '#E6F1FB' },
        guided: { DEFAULT: '#7C3AAD', bg: '#F3E8FB' },

        // Status
        success: { DEFAULT: '#1B7A4D', bg: '#E6F4EC' },   // Completed
        info: { DEFAULT: '#185FA5', bg: '#E6F1FB' },       // Reviewed
        warning: { DEFAULT: '#B4690E', bg: '#FBEBD8' },    // In Progress
        neutral: { DEFAULT: '#5F655F', bg: '#EFF0EA' },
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
