/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        lunar: {
          dark: '#0f172a',
          light: '#1e293b',
          accent: '#3b82f6',
          moon: '#fbbf24',
          newmoon: '#374151',
        }
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { 
            boxShadow: '0 0 5px rgba(251, 191, 36, 0.5)',
            opacity: '1'
          },
          '50%': { 
            boxShadow: '0 0 20px rgba(251, 191, 36, 0.8)',
            opacity: '0.8'
          },
        }
      }
    },
  },
  plugins: [],
}
