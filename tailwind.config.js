/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#1F2937',
        secondary: '#374151',
        accent: '#0F766E',
        'accent-light': '#14B8A6',
        success: '#16A34A',
        warning: '#D97706',
        danger: '#DC2626',
        'bg-main': '#F8FAFC',
        'card': '#FFFFFF',
        'border-color': '#E5E7EB',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.08), 0 1px 2px -1px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 12px 0 rgba(0,0,0,0.1)',
      },
      borderRadius: {
        card: '12px',
      },
    },
  },
  plugins: [],
}
