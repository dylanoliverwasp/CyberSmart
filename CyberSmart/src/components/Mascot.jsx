import React from 'react';

/**
 * Pip — CyberSmart's friendly Kids Mode learning buddy mascot.
 * Expresses moods: happy | curious | encouraging | celebrate | alert | thinking
 */
export function Mascot({ mood = 'happy', size = 84, message = null, className = '' }) {
  const accentMap = {
    happy: '#10B981',
    curious: '#0EA5E9',
    encouraging: '#7C3AED',
    celebrate: '#FACC15',
    alert: '#F59E0B',
    thinking: '#0EA5E9',
  };

  const halo = accentMap[mood] || '#38BDF8';

  const renderMouth = () => {
    switch (mood) {
      case 'celebrate':
        return (
          <path
            d="M39 58C41 64 55 64 57 58"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="#F59E0B"
          />
        );
      case 'curious':
      case 'thinking':
        return <circle cx="48" cy="59" r="3.4" fill="#0F172A" />;
      case 'alert':
        return (
          <path
            d="M41 60C44 56 52 56 55 60"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        );
      case 'encouraging':
      case 'happy':
      default:
        return (
          <path
            d="M40 57C42.8 61.5 53.2 61.5 56 57"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        );
    }
  };

  const renderBrows = () => {
    if (mood === 'curious' || mood === 'thinking') {
      return (
        <>
          <path d="M33 41L41 39.5" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M55 38.5L63 41" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    }
    if (mood === 'alert') {
      return (
        <>
          <path d="M34 39L41 42" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M62 39L55 42" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    }
    return null;
  };

  const svg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Pip the CyberSmart mascot feeling ${mood}`}
      className="shrink-0"
    >
      {/* Soft glow */}
      <circle cx="48" cy="50" r="40" fill={halo} fillOpacity="0.16" />

      {/* Sparkles for celebrate */}
      {mood === 'celebrate' && (
        <>
          <path d="M16 24L18.5 18L21 24L27 26.5L21 29L18.5 35L16 29L10 26.5L16 24Z" fill="#FACC15" />
          <path d="M77 20L79 15L81 20L86 22L81 24L79 29L77 24L72 22L77 20Z" fill="#7C3AED" />
          <circle cx="80" cy="68" r="4" fill="#10B981" />
          <circle cx="15" cy="66" r="3.5" fill="#0EA5E9" />
        </>
      )}

      {/* Antenna */}
      <path d="M48 18V10" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="48" cy="9" r="4.5" fill="#FACC15" stroke="#0F172A" strokeWidth="2.4" />

      {/* Shield body */}
      <path
        d="M48 16L76 26V48C76 66 64 78 48 84C32 78 20 66 20 48V26L48 16Z"
        fill="#38BDF8"
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M48 22L70 30V47.5C70 62 60.5 72 48 77.5C35.5 72 26 62 26 47.5V30L48 22Z"
        fill="#E0F2FE"
      />

      {/* Face plate */}
      <rect x="29" y="34" width="38" height="32" rx="14" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />

      {/* Eyes */}
      {renderBrows()}
      <ellipse cx="39" cy="48" rx="4" ry={mood === 'celebrate' ? '2.5' : '4.8'} fill="#0F172A" />
      <ellipse cx="57" cy="48" rx="4" ry={mood === 'celebrate' ? '2.5' : '4.8'} fill="#0F172A" />
      {mood !== 'celebrate' && (
        <>
          <circle cx="40.5" cy="46.2" r="1.5" fill="#FFFFFF" />
          <circle cx="58.5" cy="46.2" r="1.5" fill="#FFFFFF" />
        </>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="34" cy="56" rx="3.8" ry="2.2" fill="#FBCFE8" />
      <ellipse cx="62" cy="56" rx="3.8" ry="2.2" fill="#FBCFE8" />

      {/* Mouth */}
      {renderMouth()}

      {/* Small check emblem on chest */}
      <path
        d="M43 71L46.5 74.5L53 68"
        stroke="#0284C7"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (!message) {
    return <div className={`inline-flex ${className}`}>{svg}</div>;
  }

  return (
    <div className={`flex items-center gap-3.5 ${className}`}>
      {svg}
      <div className="relative bg-white border-2 border-sky-200 rounded-2xl px-4 py-3 shadow-sm max-w-md">
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-l-2 border-b-2 border-sky-200 rotate-45"
        />
        <p className="font-display font-bold text-slate-800 text-sm sm:text-base leading-snug">
          {message}
        </p>
      </div>
    </div>
  );
}
