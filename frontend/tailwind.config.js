/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#FF6900', // 米家橙色
        secondary: '#1B365D', // 深蓝色
      }
    },
  },
  plugins: [],
}