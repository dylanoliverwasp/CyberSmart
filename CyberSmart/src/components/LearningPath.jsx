import React from 'react';
import { CheckCircle2, Clock, Sparkles, ArrowRight, PlayCircle } from 'lucide-react';
import { LessonCard } from './ui/LessonCard.jsx';
import { BadgeIcon } from './ui/BadgeIcon.jsx';
import { ProgressBar } from './ui/ProgressBar.jsx';
import {
  getLessonStatus,
  getPathStats,
  getRecommendedLesson,
} from '../data/curriculum.js';

export function LearningPath({
  mode = 'adults',
  lessons,
  modeProgress,
  onOpenLesson,
}) {
  const isKids = mode === 'kids';
  const coreLessons = lessons.filter((l) => l.track === 'core');
  const bonusLessons = lessons.filter((l) => l.track === 'bonus');
  const recommended = getRecommendedLesson(lessons, modeProgress);
  const stats = getPathStats(lessons, modeProgress);

  return (
    <div className="space-y-8 animate-pop-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p
            className={`text-xs font-extrabold uppercase tracking-wider mb-1 ${
              isKids ? 'text-violet-600' : 'text-sky-700'
            }`}
          >
            {isKids ? 'Kids Mode · Ages 8–14' : 'Teens & Adults · Ages 15+'}
          </p>
          <h1
            className={`font-extrabold text-slate-900 tracking-tight ${
              isKids ? 'font-display text-3xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {isKids ? 'Your Mission Map' : 'Learning Path'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            {isKids
              ? 'Follow the path in order — or jump straight to any mission!'
              : 'Work through the core curriculum at your own pace. Every module is unlocked.'}
          </p>
        </div>

        <div className="w-full sm:w-56">
          <ProgressBar
            value={stats.coreCompleted}
            max={stats.coreTotal}
            label="Core completed"
            mode={mode}
          />
        </div>
      </div>

      {/* CORE PATH */}
      <section aria-labelledby="core-path-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="core-path-heading"
            className={`font-extrabold text-slate-900 ${
              isKids ? 'font-display text-xl' : 'text-lg'
            }`}
          >
            Core Path ({stats.coreCompleted}/{stats.coreTotal})
          </h2>
          <span className="text-xs font-semibold text-slate-500">About 4–5 mins each</span>
        </div>

        {isKids ? (
          /* Kids Mode: connected vertical journey map */
          <ol className="relative space-y-4">
            {/* Vertical connector line */}
            <span
              aria-hidden="true"
              className="hidden sm:block absolute left-7 top-8 bottom-8 w-1 rounded-full bg-amber-200"
            />
            {coreLessons.map((lesson) => {
              const status = getLessonStatus(lesson.id, modeProgress);
              const isRec = recommended?.id === lesson.id;
              const modeData = lesson.modes.kids;
              const isDone = status === 'completed';

              return (
                <li key={lesson.id} className="relative flex items-stretch gap-4">
                  {/* Map node circle */}
                  <div className="hidden sm:flex flex-col items-center shrink-0 pt-5 z-10">
                    <span
                      className={`w-14 h-14 rounded-2xl border-4 border-white shadow-md flex items-center justify-center font-display font-black text-base ${
                        isDone
                          ? 'bg-emerald-500 text-white'
                          : isRec
                          ? 'bg-violet-600 text-white ring-4 ring-violet-100'
                          : 'bg-amber-200 text-slate-800'
                      }`}
                    >
                      {isDone ? <CheckCircle2 size={24} /> : lesson.number}
                    </span>
                  </div>

                  {/* Map stop card */}
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson.id)}
                    className={`flex-1 text-left rounded-3xl bg-white p-5 border-2 shadow-kids transition-all duration-150 hover:-translate-y-0.5 ${
                      isRec
                        ? 'border-violet-400 ring-2 ring-violet-100'
                        : isDone
                        ? 'border-emerald-300'
                        : 'border-amber-200 hover:border-sky-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <BadgeIcon
                          icon={modeData.badge?.icon || lesson.icon}
                          colour={modeData.badge?.colour || lesson.colour}
                          mode="kids"
                          earned={isDone || isRec}
                          size="sm"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
                              Mission {lesson.number}
                            </span>
                            {isRec && !isDone && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-violet-100 text-violet-700">
                                <Sparkles size={11} /> Next stop
                              </span>
                            )}
                            {isDone && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                                <CheckCircle2 size={11} /> Done!
                              </span>
                            )}
                            {status === 'in_progress' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800">
                                <PlayCircle size={11} /> In progress
                              </span>
                            )}
                          </div>
                          <h3 className="font-display font-extrabold text-lg text-slate-900 leading-snug">
                            {modeData.title}
                          </h3>
                          <p className="text-sm text-slate-600 mt-0.5">{modeData.summary}</p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                          <Clock size={13} /> ~{lesson.estimatedMinutes} min
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm font-extrabold text-violet-700">
                          {isDone ? 'Play again' : status === 'in_progress' ? 'Resume' : 'Go!'}
                          <ArrowRight size={15} />
                        </span>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          /* Teens & Adults: clean card grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coreLessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                mode="adults"
                status={getLessonStatus(lesson.id, modeProgress)}
                isRecommended={recommended?.id === lesson.id}
                onOpen={onOpenLesson}
              />
            ))}
          </div>
        )}
      </section>

      {/* BONUS TRACKS */}
      {bonusLessons.length > 0 && (
        <section
          aria-labelledby="bonus-path-heading"
          className="space-y-4 pt-4 border-t border-slate-200/80"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="bonus-path-heading"
                className={`font-extrabold text-slate-900 ${
                  isKids ? 'font-display text-xl' : 'text-lg'
                }`}
              >
                Optional Bonus Tracks
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                Not required
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              {isKids
                ? 'Extra special missions tailored just for Kids Mode.'
                : 'Mode-specific topics including Public Wi-Fi, AI Scams & Deepfakes, and Digital Kindness.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bonusLessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                mode={mode}
                status={getLessonStatus(lesson.id, modeProgress)}
                isRecommended={recommended?.id === lesson.id && stats.allCoreDone}
                onOpen={onOpenLesson}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
