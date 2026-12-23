import React from 'react';
import { Compass } from 'lucide-react';
import { Mascot } from '../Mascot.jsx';

export function EmptyState({
  mode = 'adults',
  title = 'Your learning journey starts here',
  description = 'Complete your first bite-sized lesson to see your progress and earn badges.',
  actionLabel = null,
  onAction = null,
}) {
  const isKids = mode === 'kids';

  return (
    <div
      className={`text-center p-8 sm:p-10 ${
        isKids
          ? 'bg-white rounded-3xl border-2 border-dashed border-amber-300'
          : 'bg-white rounded-2xl border border-dashed border-slate-300'
      }`}
    >
      <div className="flex justify-center mb-4">
        {isKids ? (
          <Mascot mood="happy" size={84} />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
            <Compass size={28} />
          </div>
        )}
      </div>
      <h3
        className={`font-bold text-slate-900 mb-2 ${
          isKids ? 'font-display text-xl' : 'text-lg'
        }`}
      >
        {title}
      </h3>
      <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto mb-5 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`touch-target inline-flex items-center justify-center px-6 py-3 font-bold text-sm sm:text-base transition-colors ${
            isKids
              ? 'rounded-2xl bg-violet-600 hover:bg-violet-700 text-white shadow-sm'
              : 'rounded-xl bg-slate-900 hover:bg-slate-800 text-white'
          }`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
