import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          light: '#FAF8F5',
          dark: '#1C1C1E',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#2C2C2E',
        },
        'text-primary': {
          light: '#1A1A1A',
          dark: '#E8E6E3',
        },
        'text-secondary': {
          light: '#6B6B6B',
          dark: '#9A9A9A',
        },
        accent: '#C4654A',
        'accent-secondary': '#7A9E7E',
        border: {
          light: '#E8E4DF',
          dark: '#3A3A3C',
        },
        'sidebar-bg': {
          light: '#F3F0EB',
          dark: '#232325',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Source Sans 3"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      transitionDuration: {
        '150': '150ms',
      },
      transitionTimingFunction: {
        'ease-out': 'ease-out',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

export default config
