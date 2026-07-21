import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14151A',
        cloud: {
          50: '#F5F6F8',
          100: '#EAECF1',
          200: '#D7DBE3',
          300: '#B7BEC9',
          500: '#6B7280',
        },
        signal: {
          DEFAULT: '#0F9D8C',
          dark: '#0B7A6D',
          light: '#E4F5F2',
        },
        warn: '#D97706',
        danger: '#DC2626',
      },
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'sans-serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
