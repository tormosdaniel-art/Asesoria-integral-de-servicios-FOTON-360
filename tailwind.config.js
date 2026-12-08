/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#0B1F3A',
          blue: '#1E56A0',
          accent: '#2B7DE9',
          light: '#EBF3FA',
        },
      },
    },
  },
  plugins: [],
};
