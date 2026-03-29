/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        purple: { DEFAULT: '#a855f7', 500: '#a855f7' },
        pink: { DEFAULT: '#ec4899', 500: '#ec4899' },
        gold: { DEFAULT: '#fbbf24', 500: '#fbbf24' },
        teal: { DEFAULT: '#14b8a6', 500: '#14b8a6' },
        cyan: { DEFAULT: '#22d3ee', 500: '#22d3ee' },
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
