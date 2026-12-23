import React from 'react';
import { AlertCircle, RefreshCw, ArrowLeft } from 'lucide-react';

export function ErrorState({
  title = 'We couldn’t load that lesson',
  description = 'Something went wrong while opening this content. No progress has been lost.',
  onRetry = null,
  onBack = null,
  mode = 'adults',
}) {
  const isKids = mode === 'kids';

  return (
    <div
      role="alert"
      className={`text-center p-8 sm:p-10 max-w-lg mx-auto ${
        isKids
          ? 'bg-white rounded-3xl border-2 border-amber-300 shadow-kids'
          : 'bg-white rounded-2xl border border-slate-200 shadow-card'
      }`}
    >
      <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-4">
        <AlertCircle size={28} />
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">{title}</h2>
      <p className="text-slate-600 text-sm sm:text-base mb-6 leading-relaxed">{description}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm"
          >
            <RefreshCw size={16} /> Try again
          </button>
        )}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
          >
            <ArrowLeft size={16} /> Return to Learning Path
          </button>
        )}
      </div>
    </div>
  );
}
