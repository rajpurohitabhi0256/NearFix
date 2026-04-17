/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#eef2ff',   // ← was missing
          100: '#e0eaff',
          200: '#c7d7fe',
          300: '#a5b8fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        surface: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',   // ← was missing
          500: '#64748b',   // ← was missing (caused the error)
          600: '#475569',   // ← was missing
          700: '#334155',   // ← was missing
          800: '#1e293b',
          850: '#162032',
          900: '#0f172a',
          950: '#090e1a',
        },
      },
      boxShadow: {
        'card':       '0 1px 3px rgba(0,0,0,0.07), 0 4px 16px rgba(0,0,0,0.05)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.10), 0 8px 32px rgba(0,0,0,0.08)',
        'sidebar':    '4px 0 24px rgba(0,0,0,0.08)',
        'glow':       '0 0 20px rgba(99,102,241,0.35)',
      },
      animation: {
        'fade-in':      'fadeIn 0.4s ease forwards',
        'slide-up':     'slideUp 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
        'slide-in-left':'slideInLeft 0.35s cubic-bezier(0.16,1,0.3,1) forwards',
        'pulse-soft':   'pulseSoft 2.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:      { from: { opacity: 0 },                            to: { opacity: 1 } },
        slideUp:     { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideInLeft: { from: { opacity: 0, transform: 'translateX(-16px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        pulseSoft:   { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.6 } },
      },
    },
  },
  plugins: [],
}
