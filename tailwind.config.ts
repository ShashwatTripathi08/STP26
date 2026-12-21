import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="ink"]'],
  theme: {
    extend: {
      fontFamily: {
        sculpt: ['Syne', 'Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: {
          DEFAULT: 'var(--bg-canvas)',
          deep: 'var(--bg-canvas-deep)',
        },
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        glass: 'var(--bg-pill-glass)',
        inverted: 'var(--bg-inverted)',
        ink: {
          DEFAULT: 'var(--ink-primary)',
          secondary: 'var(--ink-secondary)',
          muted: 'var(--ink-muted)',
          inverted: 'var(--ink-inverted)',
        },
        line: {
          grid: 'var(--grid-line)',
          hairline: 'var(--border-hairline)',
          strong: 'var(--border-strong)',
        },
        signal: 'var(--signal-live)',
        focus: 'var(--focus-ring)',
        build: {
          iste: 'var(--build-iste)',
          'iste-soft': 'var(--build-iste-soft)',
          bolkhata: 'var(--build-bolkhata)',
          'bolkhata-soft': 'var(--build-bolkhata-soft)',
          heisenbug: 'var(--build-heisenbug)',
          'heisenbug-soft': 'var(--build-heisenbug-soft)',
          meta: 'var(--build-meta)',
          'meta-soft': 'var(--build-meta-soft)',
          sim: 'var(--build-sim)',
          'sim-soft': 'var(--build-sim-soft)',
        },
      },
      letterSpacing: {
        sculpt: '-0.06em',
        tightest: '-0.04em',
        index: '0.14em',
      },
      maxWidth: {
        stage: '1680px',
      },
      screens: {
        xs: '420px',
      },
      transitionTimingFunction: {
        curtain: 'cubic-bezier(0.76, 0, 0.24, 1)',
        reveal: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
} satisfies Config