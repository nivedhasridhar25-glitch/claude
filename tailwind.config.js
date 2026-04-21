/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eef5ff',
          100: '#d9e8ff',
          200: '#bcd6ff',
          300: '#8ebcff',
          400: '#5a98ff',
          500: '#3576f5',
          600: '#1f57db',
          700: '#1a45ad',
          800: '#183c8a',
          900: '#17356e',
        },
        ink: {
          50: '#f7f8fa',
          100: '#eef1f5',
          200: '#d9dfe8',
          300: '#b4bdcc',
          400: '#7c8699',
          500: '#525c70',
          600: '#3a4358',
          700: '#2a3144',
          800: '#1b2031',
          900: '#10131e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,19,30,0.04), 0 4px 16px rgba(16,19,30,0.06)',
      },
    },
  },
  plugins: [],
};
