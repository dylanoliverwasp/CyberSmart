import React from 'react';

export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl bg-white border border-slate-200 p-5 ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl skeleton" />
        <div className="w-20 h-5 rounded-full skeleton" />
      </div>
      <div className="w-3/4 h-5 rounded-lg skeleton mb-2.5" />
      {Array.from({ length: Math.max(1, lines - 1) }).map((_, i) => (
        <div
          key={i}
          className={`h-4 rounded-lg skeleton mb-2 ${i === lines - 2 ? 'w-1/2' : 'w-full'}`}
        />
      ))}
    </div>
  );
}
