/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        waven: {
          bg: '#08090C',
          surface: 'rgba(255, 255, 255, 0.055)',
          elevated: 'rgba(255, 255, 255, 0.10)',
          border: 'rgba(255, 255, 255, 0.14)',
          text: '#F5F5F7',
          secondary: '#989AA3',
          accent: '#A9C7FF',
          accent2: '#C7B6FF',
          glow: 'rgba(169, 199, 255, 0.18)',
        }
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          'Inter',
          'sans-serif'
        ]
      },
      boxShadow: {
        'glass-sm': '0 4px 24px -1px rgba(0, 0, 0, 0.35), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)',
        'glass-md': '0 8px 32px 0 rgba(0, 0, 0, 0.45), inset 0 1px 1.5px 0 rgba(255, 255, 255, 0.22)',
        'glass-lg': '0 16px 48px -4px rgba(0, 0, 0, 0.6), inset 0 1px 2px 0 rgba(255, 255, 255, 0.25)',
        'specular': 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.25)',
        'ambient': '0 20px 80px -10px rgba(169, 199, 255, 0.15)',
      },
      backdropBlur: {
        'xs': '4px',
        'glass': '24px',
        'glass-heavy': '40px',
      },
      animation: {
        'pulse-subtle': 'pulseSubtle 4s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'sound-bar-1': 'soundBar 1.2s ease-in-out infinite',
        'sound-bar-2': 'soundBar 0.9s ease-in-out infinite 0.2s',
        'sound-bar-3': 'soundBar 1.4s ease-in-out infinite 0.4s',
        'sound-bar-4': 'soundBar 1.1s ease-in-out infinite 0.1s',
      },
      keyframes: {
        pulseSubtle: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.03)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        soundBar: {
          '0%, 100%': { height: '30%' },
          '50%': { height: '100%' },
        }
      }
    },
  },
  plugins: [],
}
