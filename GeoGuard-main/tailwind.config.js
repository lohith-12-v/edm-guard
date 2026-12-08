/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          500: '#0284c7',
          600: '#026aa7',
          700: '#035388',
          800: '#0B2545',
          900: '#134074',
          950: '#081c36',
        },
        slate: {
          50: '#f8fafc',
          100: '#f1f5f9',
          150: '#eef2f6',
          200: '#e2e8f0',
          750: '#1e293b',
          850: '#172033',
          900: '#0f172a',
          950: '#020617',
        },
        tint: {
          bg: '#f4f6fc',        // Soft lavender/light-blue tinted off-white background
          card: '#ffffff',      // Pure surface card
          subtle: '#eef2f9',    // Soft tinted secondary container
          border: '#e1e7f0',    // Soft slate border
        },
        hazard: {
          low: '#10b981',
          medium: '#f59e0b',
          high: '#f97316',
          critical: '#ef4444',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
