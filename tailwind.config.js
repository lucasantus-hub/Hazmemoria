/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F2EDE4',
          200: '#E4DFD6',
        },
        charcoal: {
          800: '#2D2D2A',
          900: '#1C1C1A',
        },
        amae: {
          rosa: '#E6A1AD',
          granate: '#A24A5C',
          blanco: '#FFFDF9',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"League Spartan"', '"Gill Sans"', '"Gill Sans MT"', 'Calibri', 'sans-serif'],
        display: ['"Gill Sans"', '"Gill Sans MT"', '"Cabin"', 'sans-serif'],
        brand: ['"Gill Sans"', '"Gill Sans MT"', '"Cabin"', 'sans-serif'],
      },
      animation: {
        'float-up': 'floatUp 0.8s ease-out forwards',
        'pulse-subtle': 'pulseSubtle 2s infinite',
        'nfc-activate': 'nfcActivate 1.5s ease-out forwards'
      },
      keyframes: {
        floatUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        },
        nfcActivate: {
          '0%': { opacity: '0', transform: 'translate(-50%, 20px) scale(0.95)' },
          '50%': { opacity: '1', transform: 'translate(-50%, 0px) scale(1)' },
          '100%': { opacity: '1', transform: 'translate(-50%, 0) scale(1)' }
        }
      }
    },
  },
  plugins: [],
}
