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