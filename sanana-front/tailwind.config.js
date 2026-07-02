/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        apple: {
          blue: '#0071E3',
          gray: '#F5F5F7',
          darkGray: '#1D1D1F',
        }
      },
      borderRadius: {
        'apple': '12px',
        'apple-lg': '20px',
      }
    },
  },
  plugins: [],
}