/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        soma: {
          bg: '#101310',
          secondary: '#181C18',
          panel: '#202520',
          surface: '#262D26',
          border: '#343B34',
          'border-light': '#444D44',
          primary: '#E8EDE5',
          muted: '#929D90',
          dim: '#657063',
          accent: '#B7C99A',
          'accent-hover': '#C5D6AA',
          selection: '#A8B7CF',
        },
        hazard: {
          safe: '#55A878',
          'safe-bg': 'rgba(85, 168, 120, 0.15)',
          'safe-border': 'rgba(85, 168, 120, 0.4)',
          caution: '#D7A94E',
          'caution-bg': 'rgba(215, 169, 78, 0.15)',
          'caution-border': 'rgba(215, 169, 78, 0.4)',
          unsafe: '#D96A5D',
          'unsafe-bg': 'rgba(217, 106, 93, 0.15)',
          'unsafe-border': 'rgba(217, 106, 93, 0.4)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'Consolas', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0, 0, 0, 0.4)',
        'panel': '0 4px 12px rgba(0, 0, 0, 0.35)',
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '6px',
        'md': '6px',
        'lg': '8px',
      }
    },
  },
  plugins: [],
}
