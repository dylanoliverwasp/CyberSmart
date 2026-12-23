import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Compass } from 'lucide-react';
import { Mascot } from './Mascot.jsx';
import { playSound } from '../utils/sound.js';

export function ChoiceScenario({ block, mode = 'adults', soundEnabled = false, onAnswered }) {
  const isKids = mode === 'kids';
  const [selectedId, setSelectedId] = useState(null);

  const selectedOption = block.options.find((opt) => opt.id === selectedId) || null;

  const handleSelect = (opt) => {
    setSelectedId(opt.id);
    if (opt.correct) {
      playSound('correct', soundEnabled);
    } else {
      playSound('gentle', soundEnabled);
    }
    if (onAnswered) onAnswered(opt.correct);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-violet-100 text-violet-800 border border-violet-200 mb-2">
          <Compass size={13} />
          Choice Scenario
        </div>
        <h2
          className={`font-extrabold text-slate-900 ${
            isKids ? 'font-display text-2xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {block.title || 'What would you do?'}
        </h2>
      </div>

      {/* Situation prompt card */}
      <div
        className={`p-5 sm:p-6 border-2 ${
          isKids
            ? 'rounded-3xl bg-amber-50/70 border-amber-200'
            : 'rounded-2xl bg-slate-50 border-slate-200'
        }`}
      >
        <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
          {block.prompt}
        </p>
      </div>

      {/* Option choices */}
      <div className="space-y-3" role="group" aria-label="Choose your response">
        {block.options.map((opt, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const isSelected = selectedId === opt.id;
          const isGood = isSelected && opt.correct;
          const isRetry = isSelected && !opt.correct;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt)}
              aria-pressed={isSelected}
              className={`touch-target w-full text-left flex items-start gap-3.5 p-4 sm:p-5 border-2 transition-all duration-150 ${
                isKids ? 'rounded-2xl' : 'rounded-xl'
              } ${
                isGood
                  ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                  : isRetry
                  ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                  : 'border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50/30'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-full font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5 ${
                  isGood
                    ? 'bg-emerald-600 text-white'
                    : isRetry
                    ? 'bg-amber-500 text-white'
                    : isKids
                    ? 'bg-violet-100 text-violet-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {isGood ? <CheckCircle2 size={18} /> : letter}
              </span>
              <span className="text-sm sm:text-base font-semibold text-slate-900 leading-snug pt-0.5">
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Feedback consequence panel */}
      {selectedOption && (
        <div
          role="status"
          aria-live="polite"
          className={`p-5 rounded-2xl border-2 animate-pop-in ${
            selectedOption.correct
              ? 'bg-emerald-50 border-emerald-300'
              : 'bg-amber-50 border-amber-300'
          }`}
        >
          {isKids ? (
            <div className="space-y-3">
              <Mascot
                mood={selectedOption.correct ? 'celebrate' : 'encouraging'}
                size={60}
                message={`${selectedOption.feedbackTitle} — ${selectedOption.feedback}`}
              />
              {!selectedOption.correct && (
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="touch-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-amber-300 text-amber-900 font-bold text-sm hover:bg-amber-100"
                >
                  <RotateCcw size={15} /> Try another choice
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedOption.correct
                    ? 'bg-emerald-200 text-emerald-800'
                    : 'bg-amber-200 text-amber-900'
                }`}
              >
                {selectedOption.correct ? <CheckCircle2 size={20} /> : <HelpCircle size={20} />}
              </div>
              <div className="space-y-2 flex-1">
                <p className="font-extrabold text-slate-900">{selectedOption.feedbackTitle}</p>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {selectedOption.feedback}
                </p>
                {!selectedOption.correct && (
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="touch-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-sm hover:bg-amber-100"
                  >
                    <RotateCcw size={15} /> Consider another option
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
