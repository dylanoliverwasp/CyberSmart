import React from 'react';
import { CheckCircle2, Clock, PlayCircle, ArrowRight, Sparkles } from 'lucide-react';
import { BadgeIcon } from './BadgeIcon.jsx';

export function LessonCard({
  lesson,
  mode = 'adults',
  status = 'not_started', // 'not_started' | 'in_progress' | 'completed'
  isRecommended = false,
  onOpen,
}) {
  const isKids = mode === 'kids';
  const modeData = lesson.modes[mode];
  const isBonus = lesson.track === 'bonus';

  const statusMeta = {
    completed: {
      label: 'Completed',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    },
    in_progress: {
      label: 'In progress',
      classes: 'bg-sky-50 text-sky-700 border-sky-200',
      icon: PlayCircle,
    },
    not_started: {
      label: 'Not started',
      classes: 'bg-slate-100 text-slate-600 border-slate-200',
      icon: null,
    },
  }[status];

  const StatusIcon = statusMeta.icon;

  const ctaLabel =
    status === 'completed'
      ? isKids
        ? 'Play again'
        : 'Review'
      : status === 'in_progress'
      ? isKids
        ? 'Keep going'
        : 'Resume'
      : isKids
      ? 'Start mission'
      : 'Start lesson';

  const modeSpecificBadge =
    lesson.availableModes.length === 1
      ? mode === 'kids'
        ? 'Kids special'
        : '15+ bonus'
      : null;

  return (
    <button
      type="button"
      onClick={() => onOpen(lesson.id)}
      className={`group w-full text-left flex flex-col justify-between transition-all duration-200 focus-visible:outline-none ${
        isKids
          ? `rounded-3xl bg-white p-5 border-2 shadow-kids hover:-translate-y-0.5 ${
              isRecommended
                ? 'border-violet-400 ring-2 ring-violet-100'
                : status === 'completed'
                ? 'border-emerald-300'
                : 'border-amber-200 hover:border-sky-300'
            }`
          : `rounded-2xl bg-white p-5 border shadow-card hover:shadow-soft hover:border-sky-300 ${
              isRecommended
                ? 'border-sky-500 ring-2 ring-sky-100'
                : status === 'completed'
                ? 'border-emerald-200'
                : 'border-slate-200'
            }`
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <BadgeIcon
            icon={modeData.badge?.icon || lesson.icon}
            colour={modeData.badge?.colour || lesson.colour}
            mode={mode}
            earned={status !== 'not_started' || isRecommended}
            size="sm"
          />
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {isRecommended && status !== 'completed' && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isKids ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-800'
                }`}
              >
                <Sparkles size={12} /> Next up
              </span>
            )}
            {modeSpecificBadge && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                {modeSpecificBadge}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusMeta.classes}`}
            >
              {StatusIcon && <StatusIcon size={12} />}
              {statusMeta.label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-xs font-extrabold uppercase tracking-wider ${
              isBonus ? 'text-amber-700' : isKids ? 'text-violet-600' : 'text-sky-700'
            }`}
          >
            {isBonus ? 'Bonus Track' : `Lesson ${lesson.number}`}
          </span>
        </div>

        <h3
          className={`font-bold text-slate-900 leading-snug mb-1.5 ${
            isKids ? 'font-display text-lg' : 'text-base'
          }`}
        >
          {modeData.title}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
          {modeData.summary}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Clock size={14} />
          About {lesson.estimatedMinutes} mins
        </span>
        <span
          className={`inline-flex items-center gap-1 text-sm font-bold transition-transform group-hover:translate-x-0.5 ${
            isKids ? 'text-violet-700' : 'text-sky-700'
          }`}
        >
          {ctaLabel}
          <ArrowRight size={15} />
        </span>
      </div>
    </button>
  );
}
