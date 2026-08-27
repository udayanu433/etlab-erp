/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        etlab: {
          primary: '#3c8dbc',       // AdminLTE / ETLab primary blue
          primaryDark: '#367fa9',    // Hover state
          success: '#00a65a',        // Green
          info: '#00c0ef',           // Cyan
          warning: '#f39c12',        // Orange/amber
          danger: '#d9534f',         // Red
          purple: '#605ca8',         // Purple
          border: '#d2d6de',         // Light grey border
          bodyBg: '#ecf0f5',         // AdminLTE body background
          sidebarBg: '#222d32',      // Dark sidebar
          sidebarActive: '#1e282c',  // Active sidebar item
          headerBg: '#3c8dbc',       // Header background
          cardBg: '#ffffff',         // White card background
          textMuted: '#777',         // Muted text
          textDark: '#333',          // Dark text
          textLight: '#b8c7ce',     // Sidebar text
          footerBg: '#ffffff',       // Footer background
        }
      },
      fontFamily: {
        sans: ['"Source Sans Pro"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
