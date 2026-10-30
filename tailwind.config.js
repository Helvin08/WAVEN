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
        apple: {
          blue: '#0071E3',
          'blue-dark': '#0A84FF',
          bg: {
            dark: '#000000',
            light: '#FFFFFF',
          },
          surface: {
            dark: '#121214',
            light: '#F5F5F7',
          },
          elevated: {
            dark: '#1C1C1E',
            light: '#FFFFFF',
          },
          border: {
            dark: 'rgba(255, 255, 255, 0.08)',
            light: 'rgba(0, 0, 0, 0.08)',
          },
          text: {
            primary: {
              dark: '#FFFFFF',
              light: '#1D1D1F',
            },
            secondary: {
              dark: '#86868B',
              light: '#6E6E73',
            },
            tertiary: {
              dark: '#636366',
              light: '#86868B',
            },
          },
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Helvetica Neue"',
          'Helvetica',
          'Arial',
          'sans-serif'
        ]
      },
      boxShadow: {
        'apple-sm': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'apple-md': '0 8px 24px rgba(0, 0, 0, 0.12)',
        'apple-lg': '0 16px 40px rgba(0, 0, 0, 0.16)',
        'apple-sheet': '0 -8px 32px rgba(0, 0, 0, 0.25)',
      },
    },
  },
  plugins: [],
}

