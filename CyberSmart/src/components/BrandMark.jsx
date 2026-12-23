import React from 'react';

export function BrandMark({ size = 36, dark = false, showWordmark = true, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="18" fill={dark ? '#0EA5E9' : '#0F172A'} />
        <path
          d="M32 10L50 17.5V31.5C50 43.2 42.3 51.6 32 55C21.7 51.6 14 43.2 14 31.5V17.5L32 10Z"
          fill={dark ? '#0F172A' : '#0EA5E9'}
        />
        <path
          d="M32 15L45 20.4V31.2C45 40 39.4 46.6 32 49.4C24.6 46.6 19 40 19 31.2V20.4L32 15Z"
          fill={dark ? '#38BDF8' : '#38BDF8'}
        />
        <path
          d="M25.5 32.5L30.2 37.2L39.5 27.5"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-extrabold tracking-tight text-xl leading-none ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Cyber<span className="text-sky-500">Smart</span>
        </span>
      )}
    </div>
  );
}
