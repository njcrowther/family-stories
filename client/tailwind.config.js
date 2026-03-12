/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{jsx,js}'],
  theme: {
    extend: {
      colors: {
        parchment: {
          50:  '#fdf8f0',
          100: '#faefd8',
          200: '#f5ddb0',
          300: '#eec882',
          400: '#e6b05a',
          500: '#d4903a',
          600: '#b8722e',
          700: '#965826',
          800: '#7a4520',
          900: '#5e341a',
        },
        bark: {
          50:  '#f7f4ef',
          100: '#ede6d9',
          200: '#d9ccb4',
          300: '#c2ac8a',
          400: '#a98c66',
          500: '#8e7150',
          600: '#755c40',
          700: '#5e4933',
          800: '#4a3828',
          900: '#38291e',
        },
        sage: {
          50:  '#f4f7f0',
          100: '#e5edda',
          200: '#cbdab7',
          300: '#a9c28e',
          400: '#87a86a',
          500: '#698c50',
          600: '#527040',
          700: '#415933',
          800: '#334528',
          900: '#27341e',
        },
      },
      fontFamily: {
        serif: ['"Lora"', 'Georgia', 'serif'],
        sans:  ['"Inter"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'story-sm':   ['1.125rem', { lineHeight: '1.85' }],
        'story-base': ['1.25rem',  { lineHeight: '1.9' }],
        'story-lg':   ['1.5rem',   { lineHeight: '1.9' }],
        'story-xl':   ['1.875rem', { lineHeight: '1.8' }],
      },
      boxShadow: {
        'card':       '0 2px 12px rgba(94, 52, 26, 0.08), 0 1px 3px rgba(94, 52, 26, 0.05)',
        'card-hover': '0 8px 24px rgba(94, 52, 26, 0.14), 0 2px 6px rgba(94, 52, 26, 0.08)',
        'story':      '0 4px 40px rgba(94, 52, 26, 0.10)',
      },
      borderRadius: {
        'card': '12px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'quill': 'quill 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        quill: {
          '0%, 100%': { transform: 'rotate(-5deg) translateY(0)' },
          '50%': { transform: 'rotate(5deg) translateY(-4px)' },
        },
      },
    },
  },
  plugins: [],
}
