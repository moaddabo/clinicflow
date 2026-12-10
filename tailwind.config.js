/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#0b1b33', 900: '#10264a', 700: '#2a4270', 500: '#5b6f94', 100: '#e6ebf3' },
        brand: { 50: '#ecfdf8', 100: '#d1faec', 500: '#14b8a6', 600: '#0d9488', 700: '#0f766e' },
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(16,38,74,.06), 0 8px 24px rgba(16,38,74,.06)' },
      keyframes: {
        rise: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
        ring: { '0%,100%': { boxShadow: '0 0 0 0 rgba(16,185,129,.5)' }, '50%': { boxShadow: '0 0 0 18px rgba(16,185,129,0)' } },
      },
      animation: { rise: 'rise .4s ease-out both', ring: 'ring 1.8s ease-out infinite' },
    },
  },
  plugins: [],
}
