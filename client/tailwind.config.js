/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#04030a',
          900: '#070511',
          850: '#0a0718',
          800: '#0e0a1f',
          700: '#161029',
        },
        navy: {
          700: '#141c3a',
          600: '#1b2650',
          500: '#243468',
        },
        grape: {
          50: '#f5f0ff',
          100: '#ece0ff',
          200: '#d9c2ff',
          300: '#c19bff',
          400: '#a970ff',
          500: '#8f45f7',
          600: '#7a2fe0',
          700: '#6524b8',
          800: '#4f1d8f',
          900: '#37155f',
        },
        neon: {
          lilac: '#b48bff',
          pink: '#f472d0',
          mint: '#5eead4',
        },
      },
      fontFamily: {
        display: ['Sora', 'Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(169,112,255,0.28), 0 18px 60px -18px rgba(143,69,247,0.55)',
        'glow-sm': '0 0 0 1px rgba(169,112,255,0.22), 0 10px 40px -16px rgba(143,69,247,0.45)',
        card: '0 24px 70px -40px rgba(7,5,17,0.95)',
      },
      backgroundImage: {
        'grid-fade':
          'radial-gradient(circle at 50% 0%, rgba(143,69,247,0.16), transparent 60%)',
      },
      keyframes: {
        'float-slow': {
          '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(0,-18px,0) scale(1.03)' },
        },
        'aurora-shift': {
          '0%, 100%': { transform: 'translate3d(-4%, 0, 0) rotate(0deg)' },
          '50%': { transform: 'translate3d(4%, -3%, 0) rotate(6deg)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(120%)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: '0.7' },
          '70%': { transform: 'scale(1.25)', opacity: '0' },
          '100%': { transform: 'scale(1.25)', opacity: '0' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translate3d(0,16px,0)' },
          '100%': { opacity: '1', transform: 'translate3d(0,0,0)' },
        },
        'typing-dot': {
          '0%, 60%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '30%': { transform: 'translateY(-4px)', opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'float-slow': 'float-slow 9s ease-in-out infinite',
        'aurora-shift': 'aurora-shift 18s ease-in-out infinite',
        shimmer: 'shimmer 2.6s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.24,0,0.38,1) infinite',
        'fade-up': 'fade-up 0.6s ease-out both',
        'typing-dot': 'typing-dot 1.2s ease-in-out infinite',
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [],
};