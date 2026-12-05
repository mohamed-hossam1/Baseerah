// CSS variables let the dashboard use its own palette without changing public pages.
const themeColor = (name, hex) => {
  const rgb = hex.match(/[a-f\d]{2}/gi).map((value) => parseInt(value, 16)).join(' ')
  return `rgb(var(--${name}, ${rgb}) / <alpha-value>)`
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      opacity: { 15: '.15', 35: '.35', 55: '.55', 65: '.65', 85: '.85' },
      colors: {
        paper: 'var(--color-paper)',
        'paper-2': 'var(--color-paper-2)',
        'paper-3': 'var(--color-paper-3)',
        'ink-base': 'var(--color-ink)',
        'ink-2': 'var(--color-ink-2)',
        muted: 'var(--color-muted)',
        rule: 'var(--color-rule)',
        'rule-2': 'var(--color-rule-2)',
        graphite: 'var(--color-graphite)',
        'graphite-2': 'var(--color-graphite-2)',
        'graphite-ink': 'var(--color-graphite-ink)',
        'graphite-muted': 'var(--color-graphite-muted)',
        cobalt: 'var(--color-accent)',
        'cobalt-wash': 'var(--color-accent-wash)',
        'cobalt-ink': 'var(--color-accent-ink)',
        'cobalt-deep': 'var(--color-accent-deep)',
        cosmic: {
          deep: 'var(--color-graphite)',
          canvas: 'var(--color-paper-2)',
          card: 'var(--color-paper)',
          raised: 'var(--color-paper-3)',
          active: 'var(--color-accent-wash)',
        },
        lavender: {
          canvas: 'var(--color-paper-2)',
          alt: 'var(--color-paper-2)',
          tint: 'var(--color-paper-3)',
        },
        stage: {
          muted: 'var(--color-muted)',
          subtle: 'var(--color-rule-2)',
        },
        slate: {
          structure: 'var(--color-ink-2)',
        },
        primary: {
          DEFAULT: themeColor('primary-500', '#2f5beb'),
          50: themeColor('primary-50', '#f7f9fd'),
          100: themeColor('primary-100', '#eff3fb'),
          200: themeColor('primary-200', '#dee6f6'),
          300: themeColor('primary-300', '#bfcdef'),
          400: themeColor('primary-400', '#8099f5'),
          500: themeColor('primary-500', '#2f5beb'),
          600: themeColor('primary-600', '#254bd2'),
          700: themeColor('primary-700', '#203eaf'),
          800: themeColor('primary-800', '#1c3184'),
          900: themeColor('primary-900', '#162343'),
        },
        accent: {
          50: themeColor('accent-50', '#f0f5ff'),
          100: themeColor('accent-100', '#deebff'),
          200: themeColor('accent-200', '#c2d8ff'),
          300: themeColor('accent-300', '#99b9ff'),
          400: themeColor('accent-400', '#668ffa'),
          500: themeColor('accent-500', '#2f5beb'),
          600: themeColor('accent-600', '#254bd2'),
          700: themeColor('accent-700', '#203eaf'),
        },
        ink: {
          50: themeColor('ink-50', '#f6f8fb'),
          100: themeColor('ink-100', '#edf1f7'),
          200: themeColor('ink-200', '#e0e6ef'),
          300: themeColor('ink-300', '#c8d1e0'),
          400: themeColor('ink-400', '#7c889c'),
          500: themeColor('ink-500', '#6a768c'),
          600: themeColor('ink-600', '#4f5c74'),
          700: themeColor('ink-700', '#39455b'),
          800: themeColor('ink-800', '#263044'),
          900: themeColor('ink-900', '#161c2b'),
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-body)'],
        arabic: ['var(--font-arabic)'],
        mono: ['var(--font-outlier)'],
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        lift: 'var(--shadow-key)',
        key: 'var(--shadow-key)',
        'key-accent': 'var(--shadow-key-accent)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgb(var(--primary-500) / 0.35)' },
          '70%': { boxShadow: '0 0 0 10px rgb(var(--primary-500) / 0)' },
          '100%': { boxShadow: '0 0 0 0 rgb(var(--primary-500) / 0)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'dash-flow': {
          to: { strokeDashoffset: '-24' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s var(--ease-out) infinite',
        'fade-up': 'fade-up var(--dur-short) var(--ease-out) both',
        'dash-flow': 'dash-flow 1s linear infinite',
      },
    },
  },
  plugins: [],
}