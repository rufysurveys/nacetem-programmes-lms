/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7f5',
          100: '#d9ece7',
          500: '#147c69',
          600: '#0e6657',
          700: '#0b5046',
          800: '#0f5132',
          900: '#06342e',
        },
        accent: {
          500: '#b88a2e',
          600: '#9c7020',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 50px rgba(15, 23, 42, 0.06)',
        lift: '0 24px 70px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
