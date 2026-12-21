/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F7F1E8',
        card: '#FFF9F3',
        blush: '#D99AA6',
        'blush-light': '#F2DDE0',
        ink: '#39332F',
        muted: '#81766F',
        brown: '#A77C68',
        sage: '#78977D',
        border: '#E8DDD3',
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        editorial: ['"Lora"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -6px rgba(57, 51, 47, 0.08), 0 1px 4px -1px rgba(57, 51, 47, 0.04)',
        card: '0 2px 12px -4px rgba(57, 51, 47, 0.06)',
        hover: '0 10px 30px -10px rgba(167, 124, 104, 0.16)',
      },
    },
  },
  plugins: [],
};
