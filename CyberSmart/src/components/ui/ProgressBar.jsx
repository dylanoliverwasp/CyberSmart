import React from 'react';

export function ProgressBar({
  value = 0,
  max = 100,
  label = 'Progress',
  showValue = true,
  mode = 'adults',
  size = 'md',
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));
  const isKids = mode === 'kids';

  const trackHeight = size === 'sm' ? 'h-2' : size === 'lg' ? 'h-4' : 'h-2.5';
  const fillClass = isKids
    ? 'bg-gradient-to-r from-sky-400 via-violet-500 to-emerald-400'
    : 'bg-gradient-to-r from-sky-600 to-cyan-500';

  return (
    <div className={`w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {label && (
            <span className="text-xs sm:text-sm font-semibold text-slate-700">{label}</span>
          )}
          {showValue && (
            <span className="text-xs sm:text-sm font-bold text-slate-900 tabular-nums">
              {pct}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full ${trackHeight} rounded-full overflow-hidden ${
          isKids ? 'bg-amber-100 border border-amber-200' : 'bg-slate-200'
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${fillClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
