import React from 'react';

export function WelcomeIllustration({ className = 'w-full max-w-[300px]' }) {
  return (
    <svg
      viewBox="0 0 360 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Friendly digital shield surrounded by a message, lock, phone and check mark"
      className={`${className} animate-pop-in`}
    >
      {/* Ambient circles */}
      <circle cx="180" cy="152" r="118" fill="#E0F2FE" fillOpacity="0.65" />
      <circle cx="180" cy="152" r="88" fill="#FEF3C7" fillOpacity="0.55" />

      {/* Central Shield */}
      <g className="animate-float-slow">
        <path
          d="M180 62L244 88V148C244 192 216 226 180 242C144 226 116 192 116 148V88L180 62Z"
          fill="#0F172A"
        />
        <path
          d="M180 74L232 95V147C232 184 209 213 180 227C151 213 128 184 128 147V95L180 74Z"
          fill="#0EA5E9"
        />
        <path
          d="M180 86L221 103V146C221 176 203 200 180 212C157 200 139 176 139 146V103L180 86Z"
          fill="#38BDF8"
        />
        <circle cx="180" cy="148" r="30" fill="#FFFFFF" />
        <path
          d="M167 148.5L176 157.5L194 139"
          stroke="#059669"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Floating message bubble (top-left) */}
      <g transform="translate(36 62)">
        <rect width="74" height="50" rx="14" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="3" />
        <path d="M18 50L10 62L28 50" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="3" strokeLinejoin="round" />
        <line x1="16" y1="20" x2="58" y2="20" stroke="#0EA5E9" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="16" y1="32" x2="44" y2="32" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
      </g>

      {/* Floating padlock (top-right) */}
      <g transform="translate(262 54)">
        <rect width="62" height="62" rx="16" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="3" />
        <path d="M22 29V23C22 18 26 14 31 14C36 14 40 18 40 23V29" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
        <rect x="17" y="28" width="28" height="21" rx="6" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
        <circle cx="31" cy="38.5" r="3.2" fill="#0F172A" />
      </g>

      {/* Floating phone (bottom-left) */}
      <g transform="translate(46 184)">
        <rect width="58" height="74" rx="14" fill="#FFFFFF" stroke="#C4B5FD" strokeWidth="3" />
        <rect x="15" y="10" width="28" height="44" rx="6" fill="#EDE9FE" />
        <circle cx="29" cy="63" r="3" fill="#7C3AED" />
        <path d="M23 32L27.5 36.5L36 27.5" stroke="#7C3AED" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Floating check badge (bottom-right) */}
      <g transform="translate(258 192)">
        <circle cx="30" cy="30" r="28" fill="#10B981" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M19 30.5L26.5 38L42 22.5" stroke="#FFFFFF" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Subtle sparkle dots */}
      <circle cx="118" cy="40" r="5" fill="#FACC15" />
      <circle cx="246" cy="148" r="4" fill="#7C3AED" fillOpacity="0.6" />
      <circle cx="102" cy="152" r="4.5" fill="#10B981" fillOpacity="0.7" />
    </svg>
  );
}

export function KidsModeArt() {
  return (
    <svg viewBox="0 0 180 110" fill="none" className="w-full h-24" aria-hidden="true">
      <rect width="180" height="110" rx="18" fill="#FFF3D6" />
      <circle cx="36" cy="28" r="14" fill="#FACC15" fillOpacity="0.65" />
      <circle cx="148" cy="82" r="18" fill="#A78BFA" fillOpacity="0.35" />
      <circle cx="148" cy="28" r="8" fill="#34D399" fillOpacity="0.65" />
      {/* Mini friendly shield buddy */}
      <path d="M90 18L118 28V50C118 68 106 80 90 87C74 80 62 68 62 50V28L90 18Z" fill="#38BDF8" stroke="#0F172A" strokeWidth="3" />
      <rect x="71" y="37" width="38" height="28" rx="12" fill="#FFFFFF" />
      <circle cx="81" cy="49" r="3.4" fill="#0F172A" />
      <circle cx="99" cy="49" r="3.4" fill="#0F172A" />
      <path d="M83 56C86 60 94 60 97 56" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
      <ellipse cx="75" cy="54" rx="2.8" ry="1.8" fill="#FBCFE8" />
      <ellipse cx="105" cy="54" rx="2.8" ry="1.8" fill="#FBCFE8" />
      {/* Sticker star */}
      <path d="M40 70L43 62L46 70L54 73L46 76L43 84L40 76L32 73L40 70Z" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
    </svg>
  );
}

export function AdultsModeArt() {
  return (
    <svg viewBox="0 0 180 110" fill="none" className="w-full h-24" aria-hidden="true">
      <rect width="180" height="110" rx="18" fill="#E2E8F0" fillOpacity="0.45" />
      {/* Clean browser/email window card */}
      <rect x="26" y="18" width="128" height="74" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="26" y="18" width="128" height="18" rx="12" fill="#0F172A" />
      <rect x="26" y="28" width="128" height="8" fill="#0F172A" />
      <circle cx="38" cy="27" r="2.8" fill="#64748B" />
      <circle cx="48" cy="27" r="2.8" fill="#64748B" />
      <circle cx="58" cy="27" r="2.8" fill="#64748B" />
      <rect x="38" y="48" width="60" height="7" rx="3.5" fill="#CBD5E1" />
      <rect x="38" y="61" width="76" height="6" rx="3" fill="#E2E8F0" />
      <rect x="38" y="73" width="46" height="6" rx="3" fill="#0EA5E9" fillOpacity="0.35" />
      {/* Shield check seal */}
      <circle cx="132" cy="64" r="16" fill="#059669" />
      <path d="M125 64.5L130 69.5L140 59.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LessonVisual({ kind = 'shield', mode = 'adults' }) {
  const isKids = mode === 'kids';
  const bg = isKids ? '#FFF3D6' : '#F1F5F9';
  const accent = isKids ? '#7C3AED' : '#0284C7';
  const accent2 = isKids ? '#10B981' : '#059669';

  if (kind === 'password') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <rect x="28" y="34" width="142" height="42" rx="12" fill="#FFFFFF" stroke={accent} strokeWidth="2.5" />
        <circle cx="48" cy="55" r="5" fill={accent} />
        <circle cx="66" cy="55" r="5" fill={accent} />
        <circle cx="84" cy="55" r="5" fill={accent} />
        <circle cx="102" cy="55" r="5" fill={accent} />
        <circle cx="120" cy="55" r="5" fill={accent2} />
        <circle cx="138" cy="55" r="5" fill={accent2} />
        <circle cx="156" cy="55" r="5" fill={accent2} />
        <g transform="translate(184 26)">
          <path d="M14 26V18C14 11 19 6 26 6C33 6 38 11 38 18V26" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <rect x="6" y="24" width="40" height="32" rx="9" fill={accent2} stroke="#0F172A" strokeWidth="2.5" />
          <path d="M19 40L24 45L33 35" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    );
  }

  if (kind === 'phishing') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <rect x="34" y="24" width="148" height="64" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
        <path d="M36 28L108 62L180 28" stroke={accent} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="52" y="68" width="60" height="7" rx="3.5" fill="#E2E8F0" />
        <circle cx="196" cy="56" r="24" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
        <path d="M196 44V58" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
        <circle cx="196" cy="67" r="2.8" fill="#B45309" />
      </svg>
    );
  }

  if (kind === 'link') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <rect x="24" y="34" width="212" height="42" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
        <rect x="36" y="47" width="84" height="16" rx="5" fill="#E2E8F0" />
        <rect x="126" y="47" width="62" height="16" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <circle cx="209" cy="55" r="14" fill={accent} />
        <path d="M203 55L207 59L216 50" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (kind === 'privacy' || kind === 'footprint') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <circle cx="102" cy="55" r="30" fill="#FFFFFF" stroke={accent} strokeWidth="3" />
        <circle cx="102" cy="48" r="10" fill={accent} fillOpacity="0.25" />
        <path d="M84 72C88 62 116 62 120 72" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        <rect x="148" y="30" width="76" height="50" rx="12" fill="#FFFFFF" stroke={accent2} strokeWidth="2.5" />
        <rect x="160" y="44" width="38" height="7" rx="3.5" fill={accent2} />
        <rect x="160" y="59" width="52" height="6" rx="3" fill="#CBD5E1" />
      </svg>
    );
  }

  if (kind === 'shopping') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <rect x="64" y="24" width="132" height="64" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
        <rect x="82" y="40" width="56" height="8" rx="4" fill={accent} />
        <rect x="82" y="56" width="96" height="7" rx="3.5" fill="#E2E8F0" />
        <rect x="82" y="69" width="44" height="8" rx="4" fill={accent2} />
        <circle cx="192" cy="34" r="15" fill={accent2} stroke="#FFFFFF" strokeWidth="3" />
        <path d="M186 34.5L190 38.5L199 29.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (kind === 'wifi' || kind === 'network') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <path d="M84 62C109 39 151 39 176 62" stroke={accent} strokeWidth="6" strokeLinecap="round" />
        <path d="M100 74C116 59 144 59 160 74" stroke={accent} strokeWidth="6" strokeLinecap="round" />
        <circle cx="130" cy="84" r="6" fill={accent2} />
        <path d="M68 48C103 18 157 18 192 48" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" strokeDasharray="6 6" />
      </svg>
    );
  }

  if (kind === 'ai') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <circle cx="96" cy="55" r="28" fill="#FFFFFF" stroke={accent} strokeWidth="3" />
        <path d="M84 55C84 48 108 48 108 55" stroke={accent} strokeWidth="3" strokeLinecap="round" />
        <circle cx="90" cy="50" r="2.5" fill="#0F172A" />
        <circle cx="102" cy="50" r="2.5" fill="#0F172A" />
        <path d="M132 55H146" stroke="#94A3B8" strokeWidth="3" strokeDasharray="4 4" />
        <rect x="154" y="30" width="66" height="50" rx="12" fill="#FFFFFF" stroke="#D97706" strokeWidth="2.5" />
        <path d="M170 62V48M180 68V42M190 60V50M200 66V44" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'kindness') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
        <rect width="260" height="110" rx="18" fill={bg} />
        <path
          d="M130 82C130 82 88 60 88 39C88 28 97 20 107 20C115 20 123 25 130 33C137 25 145 20 153 20C163 20 172 28 172 39C172 60 130 82 130 82Z"
          fill="#F472B6"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <circle cx="62" cy="52" r="10" fill="#FACC15" fillOpacity="0.8" />
        <circle cx="198" cy="48" r="12" fill="#34D399" fillOpacity="0.8" />
      </svg>
    );
  }

  // Default shield visual
  return (
    <svg viewBox="0 0 260 110" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
      <rect width="260" height="110" rx="18" fill={bg} />
      <path d="M130 16L164 29V55C164 74 149 88 130 95C111 88 96 74 96 55V29L130 16Z" fill={accent} />
      <path d="M117 55L126 64L144 45" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="68" cy="40" r="8" fill={accent2} fillOpacity="0.35" />
      <circle cx="194" cy="70" r="10" fill="#FACC15" fillOpacity="0.55" />
    </svg>
  );
}
