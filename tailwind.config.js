/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#090D16',
          900: '#0D1117',
          850: '#11161F',
          800: '#161B26',
          700: '#1C232F',
          600: '#27303F',
          500: '#3A4658',
          400: '#5C6B82',
          300: '#8B97AB',
          200: '#B8C2D4',
          100: '#E0E6F0',
        },
        accent: {
          DEFAULT: '#6366F1',
          50: '#EEF0FF',
          100: '#E0E3FF',
          200: '#C7CCFE',
          300: '#A5ACFD',
          400: '#8189FB',
          500: '#6366F1',
          600: '#5046E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312F7E',
        },
        violet2: {
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        emerald2: {
          400: '#34D399',
          500: '#10B981',
        },
        amber2: {
          400: '#FBBF24',
          500: '#F59E0B',
        },
        rose2: {
          400: '#FB7185',
          500: '#F43F5E',
        },
        flamingo: {
          400: '#F472B6',
          500: '#EC4899',
          600: '#DB2777',
        },
      },
      backgroundImage: {
        'grid-glow':
          'radial-gradient(circle at 15% 0%, rgba(99,102,241,0.12), transparent 40%), radial-gradient(circle at 85% 5%, rgba(139,92,246,0.10), transparent 45%), radial-gradient(circle at 50% 100%, rgba(99,102,241,0.06), transparent 50%)',
        'glass-panel':
          'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))',
        'hero-glow':
          'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99,102,241,0.25), transparent), radial-gradient(ellipse 60% 50% at 80% 50%, rgba(139,92,246,0.15), transparent)',
        'pink-ambient':
          'radial-gradient(ellipse 80% 80% at 50% -20%, rgba(236,72,153,0.15), rgba(255,255,255,0))',
        'pink-ambient-soft':
          'radial-gradient(ellipse 60% 60% at 70% 0%, rgba(236,72,153,0.10), transparent 60%)',
        'ambient-indigo':
          'radial-gradient(ellipse 80% 80% at 50% -20%, rgba(99,102,241,0.15), rgba(255,255,255,0))',
        'ambient-purple':
          'radial-gradient(ellipse 60% 60% at 80% 20%, rgba(139,92,246,0.15), transparent 70%)',
        'ambient-cyan':
          'radial-gradient(ellipse 60% 60% at 20% 80%, rgba(6,182,212,0.10), transparent 70%)',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(99,102,241,0.25), 0 8px 30px rgba(99,102,241,0.18)',
        'glow-violet': '0 0 0 1px rgba(139,92,246,0.25), 0 8px 30px rgba(139,92,246,0.15)',
        'glow-flamingo': '0 0 0 1px rgba(236,72,153,0.25), 0 8px 30px rgba(236,72,153,0.15)',
        'pink-glow': '0 0 30px rgba(236,72,153,0.15), 0 0 60px rgba(236,72,153,0.08)',
        'pink-hover': '0 10px 40px -10px rgba(236,72,153,0.25)',
        panel: '0 10px 40px -10px rgba(0,0,0,0.7)',
        'inner-glow': 'inset 0 1px 0 0 rgba(255,255,255,0.06)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.8)', opacity: '0.6' },
          '100%': { transform: 'scale(2)', opacity: '0' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        glowpulse: {
          '0%,100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'sparkle': {
          '0%,100%': { opacity: '0.4', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in': 'fade-in 0.4s ease both',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.16,1,0.3,1) both',
        shimmer: 'shimmer 2.2s linear infinite',
        float: 'float 4s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 1.6s ease-out infinite',
        'spin-slow': 'spin-slow 2s linear infinite',
        'slide-in': 'slide-in 0.4s cubic-bezier(0.16,1,0.3,1) both',
        glowpulse: 'glowpulse 3s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.6s cubic-bezier(0.16,1,0.3,1) both',
        sparkle: 'sparkle 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
