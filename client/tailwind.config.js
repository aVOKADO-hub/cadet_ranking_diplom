/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        olive: {
          900: '#1a1f0e',
          800: '#252c12',
          700: '#313d18',
          600: '#3d4e1e',
          500: '#4a5f24',
          400: '#6b8a34',
          300: '#8fb04a',
          200: '#b5d06e',
          100: '#d8e8a8',
        },
        gold: {
          500: '#c9a227',
          400: '#e0b840',
          300: '#f0cc66',
        },
      },
      fontFamily: {
        mono: ['"Share Tech Mono"', 'monospace'],
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['"Exo 2"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
