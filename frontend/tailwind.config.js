/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        darkBg: '#0f172a', /* Slate 900 */
        darkSidebar: '#1e293b', /* Slate 800 */
        darkCard: '#1e293b',
        primary: '#3b82f6', /* Blue 500 */
        primaryHover: '#2563eb',
        accent: '#8b5cf6', /* Violet 500 */
      }
    },
  },
  plugins: [],
}
