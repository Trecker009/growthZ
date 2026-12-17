/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Merriweather', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        ui: ['Urbanist', '"Instrument Sans"', 'sans-serif']
      },
      colors: {
        gz: {
          blue: '#015FF8',
          'blue-hover': '#004DD1',
          'blue-glow': '#0163F8',
          'blue-royal': '#2563EB',
          violet: '#A15EFF',
          indigo: '#7A3CFB',
          magenta: '#DA0AFF',
          coral: '#FF5A68',
          hero: '#070B14',
          'hero-panel': '#080D18',
          dark: '#101827',
          'dark-elevated': '#11203D',
          footer: '#0D1422',
          frame: '#05080F',
          bento: '#F3F4F7',
          'ink-head': '#060B27',
          'ink-strong': '#12172E',
          'ink-body': '#60646F',
          'border-bento': '#C7CBD6',
          'border-soft': '#E4E6EF'
        }
      },
      boxShadow: {
        bento: '0 20px 60px rgba(15, 23, 42, 0.06)',
        'arc-card': '0 24px 56px rgba(3, 6, 16, 0.55)',
        'arc-hover': '0 0 0 2px rgba(255, 255, 255, 0.36), 0 28px 68px rgba(2, 6, 20, 0.8), 0 0 44px rgba(122, 60, 251, 0.38)'
      },
      backgroundImage: {
        'grad-badge': 'linear-gradient(135deg, #FF5A68 0%, #DA0AFF 100%)',
        'grad-line': 'linear-gradient(110deg, #FF5A68 0%, #E33AB8 28%, #B321F2 54%, #6A3BFA 78%, #015FF8 100%)',
        'grad-orb': 'radial-gradient(130% 130% at 85% 12%, #FF6B73 0%, #F0469E 22%, #C62CF0 46%, #7A3CFB 70%, #2A5BF8 100%)',
        'hero-flow':
          'radial-gradient(65% 55% at 14% 18%, rgba(1, 95, 248, 0.24) 0%, transparent 70%), radial-gradient(55% 50% at 88% 16%, rgba(255, 90, 104, 0.14) 0%, transparent 70%), radial-gradient(60% 55% at 74% 86%, rgba(217, 10, 255, 0.14) 0%, transparent 72%), radial-gradient(65% 60% at 48% 52%, rgba(94, 46, 255, 0.17) 0%, transparent 75%), linear-gradient(155deg, #060A14 0%, #0B1325 52%, #070B16 100%)'
      },
      keyframes: {
        wavePulse: {
          '0%, 100%': { transform: 'scaleY(0.65)', opacity: '0.65' },
          '50%': { transform: 'scaleY(1.1)', opacity: '1' }
        }
      },
      animation: {
        'wave-pulse': 'wavePulse 1.6s ease-in-out infinite'
      },
      transitionTimingFunction: {
        'gz-out': 'cubic-bezier(0.23, 1, 0.32, 1)'
      }
    }
  },
  plugins: []
};
