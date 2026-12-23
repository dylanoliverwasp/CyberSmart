import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, PlayCircle } from 'lucide-react';
import { LessonVisual } from './Illustrations.jsx';
import { BadgeIcon } from './ui/BadgeIcon.jsx';

export function LessonOverview({
  lesson,
  mode = 'adults',
  status = 'not_started',
  savedBlockIndex = 0,
  onStart,
  onBack,
}) {
  const isKids = mode === 'kids';
  const modeData = lesson.modes[mode];
  const isBonus = lesson.track === 'bonus';
  const isResume = status === 'in_progress' && savedBlockIndex > 0;

  return (
    <div className="max-w-2xl mx-auto animate-pop-in space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="touch-target inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 rounded-xl px-2.5 -ml-2.5 transition-colors"
      >
        <ArrowLeft size={18} />
        Back to {isKids ? 'Missions' : 'Learning Path'}
      </button>

      <div
        className={`p-6 sm:p-8 border-2 ${
          isKids
            ? 'rounded-3xl bg-white border-amber-200 shadow-kids'
            : 'rounded-3xl bg-white border-slate-200 shadow-soft'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <BadgeIcon
              icon={modeData.badge?.icon || lesson.icon}
              colour={modeData.badge?.colour || lesson.colour}
              mode={mode}
              earned={status === 'completed'}
              size="sm"
            />
            <span
              className={`text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                isBonus
                  ? 'bg-amber-100 text-amber-900'
                  : isKids
                  ? 'bg-violet-100 text-violet-700'
                  : 'bg-sky-100 text-sky-800'
              }`}
            >
              {isBonus ? 'Bonus Track' : `Lesson ${lesson.number}`}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600">
            <Clock size={15} />
            About {lesson.estimatedMinutes} mins
          </span>
        </div>

        <h1
          className={`font-extrabold text-slate-900 tracking-tight mb-3 ${
            isKids ? 'font-display text-3xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          {modeData.title}
        </h1>

        <p className="text-base text-slate-600 leading-relaxed mb-6">{modeData.preview}</p>

        <div className="mb-6">
          <LessonVisual kind={modeData.visual || lesson.icon} mode={mode} />
        </div>

        {/* Max 3 learning outcomes */}
        <div className="mb-7">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
            {isKids ? 'In this mission you’ll learn:' : 'Learning outcomes'}
          </h2>
          <ul className="space-y-2.5">
            {(modeData.outcomes || []).slice(0, 3).map((outcome, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800">
                <CheckCircle2
                  size={19}
                  className={`shrink-0 mt-0.5 ${isKids ? 'text-emerald-600' : 'text-sky-600'}`}
                />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => onStart(isResume ? savedBlockIndex : 0)}
          className={`touch-target w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl text-white font-bold text-base transition-colors ${
            isKids
              ? 'bg-violet-600 hover:bg-violet-700 font-display text-lg shadow-sm'
              : 'bg-slate-900 hover:bg-slate-800'
          }`}
        >
          {isResume ? <PlayCircle size={20} /> : null}
          <span>
            {isResume
              ? isKids
                ? 'Resume mission'
                : 'Resume lesson'
              : status === 'completed'
              ? isKids
                ? 'Play again'
                : 'Review lesson'
              : isKids
              ? 'Start mission'
              : 'Start lesson'}
          </span>
          <ArrowRight size={19} />
        </button>

        {isResume && (
          <button
            type="button"
            onClick={() => onStart(0)}
            className="touch-target w-full mt-2.5 py-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-slate-800"
          >
            Start from the beginning instead
          </button>
        )}
      </div>
    </div>
  );
}
