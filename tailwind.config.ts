import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      // Desktop UX spec distinguishes 1024-1439 from >=1440 (wider grids,
      // full-width filter/map panes). Default Tailwind `xl` (1280px) isn't
      // used anywhere in this codebase yet, so it's safe to repurpose here.
      xl: '1440px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        border: 'var(--border)',
        text: 'var(--text)',
        'text-muted': 'var(--text-muted)',
        'text-faint': 'var(--text-faint)',
        professor: 'var(--professor)',
        academia: 'var(--academia)',
        info: 'var(--info)',
        success: 'var(--success)',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      borderRadius: {
        card: '0.75rem',
      },
    },
  },
  plugins: [],
} satisfies Config
