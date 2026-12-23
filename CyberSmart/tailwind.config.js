/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,json}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Nunito"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        kids: {
          cream: '#FFFBF2',
          sand: '#FFF3D6',
          card: '#FFFFFF',
          sun: '#FACC15',
          sunDark: '#CA8A04',
          sky: '#0EA5E9',
          skySoft: '#E0F2FE',
          violet: '#7C3AED',
          violetSoft: '#F3E8FF',
          mint: '#10B981',
          mintSoft: '#D1FAE5',
          ink: '#1E293B',
          muted: '#475569',
        },
        adult: {
          navy: '#0F172A',
          slate: '#1E293B',
          surface: '#F8FAFC',
          card: '#FFFFFF',
          accent: '#0284C7',
          accentSoft: '#E0F2FE',
          cyan: '#0891B2',
          cyanSoft: '#ECFEFF',
          success: '#059669',
          successSoft: '#ECFDF5',
          caution: '#B45309',
          cautionSoft: '#FFFBEB',
          ink: '#0F172A',
          muted: '#475569',
        },
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(15, 23, 42, 0.12)',
        kids: '0 6px 0 0 rgba(15, 23, 42, 0.06), 0 12px 24px -8px rgba(15, 23, 42, 0.08)',
        card: '0 1px 3px rgba(15, 23, 42, 0.06), 0 6px 16px -8px rgba(15, 23, 42, 0.08)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        confettiFall: {
          '0%': { transform: 'translateY(-20px) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(280px) rotate(540deg)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 4.5s ease-in-out infinite',
        'pop-in': 'popIn 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'confetti-fall': 'confettiFall 1.8s ease-out forwards',
        shimmer: 'shimmer 1.6s linear infinite',
        'fade-in': 'fadeIn 200ms ease-out forwards',
      },
    },
  },
  plugins: [],
};
