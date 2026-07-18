/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        jakarta: ['var(--font-jakarta)', 'sans-serif'],
        open: ['var(--font-open)', 'sans-serif'],
        bengali: ['var(--font-bengali)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}