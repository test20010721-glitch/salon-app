/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-noto)', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fdf4f0',
          100: '#fbe5d8',
          200: '#f5c7a8',
          300: '#eda070',
          400: '#e27840',
          500: '#d4601e',
          600: '#b34d18',
          700: '#8e3b13',
          800: '#6d2d0f',
          900: '#4e1f0a',
        },
        warm: {
          50: '#faf9f7',
          100: '#f3f0ec',
          200: '#e6e0d8',
          300: '#d4ccc0',
          400: '#b8ac9c',
          500: '#9c8e7a',
          600: '#7d7062',
          700: '#615749',
          800: '#463f35',
          900: '#2d2820',
        },
      },
      animation: {
        'slide-in': 'slideIn 0.2s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        slideIn: {
          from: { transform: 'translateY(8px)', opacity: 0 },
          to: { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}
