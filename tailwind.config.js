/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#02040d',
          900: '#04081a',
          850: '#060c24',
          800: '#0a1230',
          700: '#101a42',
          600: '#182654',
          500: '#24356e',
        },
        midnight: {
          900: '#050a18',
          800: '#0a1128',
          700: '#111a38',
          600: '#1a2647',
        },
        cosmic: {
          300: '#b49aff',
          400: '#9a7bfc',
          500: '#7c5cf1',
          600: '#6244d4',
          700: '#4c33aa',
          800: '#3a2680',
          900: '#2a1b5e',
        },
        cyan: {
          glow: '#3ee6ff',
          soft: '#8ef2ff',
          dim: '#1899b8',
        },
        gold: {
          300: '#ffd08a',
          400: '#ffab4a',
          500: '#f98e1b',
          600: '#d9700a',
          700: '#a85306',
        },
        nebula: {
          pink: '#e05fa8',
          magenta: '#c13d92',
        },
      },
      fontFamily: {
        display: ['"Orbitron"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['"Outfit"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.25em',
      },
      boxShadow: {
        glow: '0 0 24px rgba(62, 230, 255, 0.25)',
        'glow-gold': '0 0 24px rgba(249, 142, 27, 0.3)',
        panel: '0 20px 60px -20px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      backgroundImage: {
        'panel-gradient': 'linear-gradient(160deg, rgba(16,26,66,0.85), rgba(5,10,24,0.92))',
        'hero-glow':
          'radial-gradient(ellipse at 30% 20%, rgba(124,92,241,0.25), transparent 55%), radial-gradient(ellipse at 75% 70%, rgba(62,230,255,0.18), transparent 50%), radial-gradient(ellipse at 60% 30%, rgba(249,142,27,0.08), transparent 45%)',
      },
      animation: {
        'spin-slow': 'spin 24s linear infinite',
        'float-slow': 'floaty 9s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 4s ease-in-out infinite',
        'shimmer': 'shimmer 6s linear infinite',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
