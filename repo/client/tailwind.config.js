/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    /* In rem, so a visitor who sets larger text also gets the roomier, simpler layout sooner */
    screens: { sm: '40rem', md: '48rem', lg: '64rem', xl: '80rem', '2xl': '96rem' },
    extend: {
      colors: {
        /* Handoff v3 — paper + void + ember */
        paper: '#fdfcf9', /* cream white 2026-12-22, on request */
        'paper-0': '#fffefc', /* raised surfaces - replaces pure white */
        'paper-2': '#f5f3ec',
        ink: '#17171a',
        'ink-soft': '#5b5b60',
        'ink-faint': '#5f5f67',
        line: '#e8e5dd',
        void: '#0b0b0d',
        'void-2': '#17171a',
        carbon: '#212125',
        phos: '#f4ede8',
        ember: '#ff6301',
        'ember-deep': '#a83c00',
        'ember-lite': '#ff8a4a',
        tint: '#ffe8d9',
        ghost: '#a39d99',
        /* Booking / intake confirmation states */
        success: '#1d7a5f',
        'success-tint': '#eaf7f2',
      },
      fontFamily: {
        body:    ['"Geist"', 'system-ui', '-apple-system', 'sans-serif'],
        sans:    ['"Geist"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Geist"', 'system-ui', 'sans-serif'],
        mono:    ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '8px',
        btn:  '12px',
      },
    },
  },
  plugins: [],
};
