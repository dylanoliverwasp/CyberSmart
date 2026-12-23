import React, { useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { BadgeIcon } from './ui/BadgeIcon.jsx';
import { ProgressBar } from './ui/ProgressBar.jsx';
import { EmptyState } from './ui/EmptyState.jsx';
import { Mascot } from './Mascot.jsx';
import { getPathStats } from '../data/curriculum.js';

export function ProgressView({
  mode = 'adults',
  tab = 'progress', // 'progress' | 'badges'
  lessons,
  modeProgress,
  onOpenLesson,
  onNavigate,
}) {
  const isKids = mode === 'kids';
  const stats = getPathStats(lessons, modeProgress);
  const streakCount = modeProgress.streak?.count || 0;
  const [expandedLessonId, setExpandedLessonId] = useState(null);

  const completedList = lessons.filter((l) => modeProgress.completedLessons[l.id]);
  const isEmpty = completedList.length === 0;

  if (tab === 'badges') {
    return (
      <div className="space-y-6 animate-pop-in">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p
              className={`text-xs font-extrabold uppercase tracking-wider mb-1 ${
                isKids ? 'text-violet-600' : 'text-sky-700'
              }`}
            >
              {isKids ? 'Kids Mode sticker wall' : 'Teens & Adults achievements'}
            </p>
            <h1
              className={`font-extrabold text-slate-900 tracking-tight ${
                isKids ? 'font-display text-3xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {isKids ? 'Your Badges' : 'Achievements'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {modeProgress.badges.length} of {lessons.length} unlocked in this mode. Stored
              separately from the other learning mode.
            </p>
          </div>
        </div>

        {isEmpty ? (
          <EmptyState
            mode={mode}
            title="Your learning journey starts here"
            description={
              isKids
                ? 'Complete your first mission to earn a shiny sticker badge for your wall!'
                : 'Complete a module to unlock your first achievement badge.'
            }
            actionLabel={isKids ? 'Explore Missions' : 'Browse Learning Path'}
            onAction={() => onNavigate('path')}
          />
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {lessons.map((lesson) => {
            const modeData = lesson.modes[mode];
            const earned = modeProgress.badges.find((b) => b.lessonId === lesson.id);
            const badgeMeta = modeData.badge || {
              name: modeData.title,
              icon: lesson.icon,
              colour: lesson.colour,
            };

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                className={`text-left p-5 border-2 transition-all flex items-center gap-4 ${
                  isKids ? 'rounded-3xl' : 'rounded-2xl'
                } ${
                  earned
                    ? isKids
                      ? 'bg-white border-amber-300 shadow-kids hover:-translate-y-0.5'
                      : 'bg-white border-emerald-200 shadow-card hover:border-sky-300'
                    : 'bg-slate-50 border-dashed border-slate-200 hover:border-slate-300'
                }`}
              >
                <BadgeIcon
                  icon={badgeMeta.icon}
                  colour={badgeMeta.colour}
                  mode={mode}
                  earned={Boolean(earned)}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    {lesson.track === 'bonus' ? 'Bonus Track' : `Lesson ${lesson.number}`}
                  </p>
                  <p
                    className={`font-extrabold truncate ${
                      earned ? 'text-slate-900' : 'text-slate-500'
                    } ${isKids ? 'font-display text-lg' : 'text-base'}`}
                  >
                    {badgeMeta.name}
                  </p>
                  <p className="text-xs font-semibold mt-0.5 text-slate-500">
                    {earned ? (
                      <span className="text-emerald-700 inline-flex items-center gap-1">
                        <CheckCircle2 size={12} /> Unlocked
                      </span>
                    ) : (
                      'Tap to play & earn'
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Progress view
  return (
    <div className="space-y-6 sm:space-y-8 animate-pop-in">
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
          Your Progress
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Progress and badges are stored separately for each mode on this device.
        </p>
      </div>

      {isEmpty ? (
        <EmptyState
          mode={mode}
          title="Your learning journey starts here"
          description="Finish your first 5-minute lesson to see completed topics, your streak and earned badges."
          actionLabel={isKids ? 'Start first mission' : 'Start first lesson'}
          onAction={() => onOpenLesson(lessons[0]?.id)}
        />
      ) : (
        <>
          {isKids && (
            <Mascot
              mood={stats.allCoreDone ? 'celebrate' : 'happy'}
              size={72}
              message={
                stats.allCoreDone
                  ? 'You finished every single core mission! Amazing work!'
                  : `You’ve completed ${stats.totalCompleted} mission${
                      stats.totalCompleted === 1 ? '' : 's'
                    } so far. Keep going!`
              }
            />
          )}

          {/* Clean meaningful stat summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              className={`p-5 border ${
                isKids
                  ? 'rounded-3xl bg-white border-2 border-amber-200 shadow-kids'
                  : 'rounded-2xl bg-white border-slate-200 shadow-card'
              }`}
            >
              <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">
                <BookOpen size={14} className="text-sky-600" />
                Completed
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {stats.totalCompleted}{' '}
                <span className="text-base font-semibold text-slate-500">
                  / {stats.totalLessons}
                </span>
              </p>
            </div>

            <div
              className={`p-5 border ${
                isKids
                  ? 'rounded-3xl bg-white border-2 border-amber-200 shadow-kids'
                  : 'rounded-2xl bg-white border-slate-200 shadow-card'
              }`}
            >
              <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">
                <Award size={14} className="text-violet-600" />
                {isKids ? 'Stickers earned' : 'Achievements'}
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {modeProgress.badges.length}
              </p>
            </div>

            <div
              className={`p-5 border ${
                isKids
                  ? 'rounded-3xl bg-white border-2 border-amber-200 shadow-kids'
                  : 'rounded-2xl bg-white border-slate-200 shadow-card'
              }`}
            >
              <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">
                <Flame size={14} className="text-amber-600" />
                Current streak
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {streakCount}{' '}
                <span className="text-base font-semibold text-slate-500">
                  {streakCount === 1 ? 'day' : 'days'}
                </span>
              </p>
            </div>
          </div>

          <div
            className={`p-6 border ${
              isKids
                ? 'rounded-3xl bg-white border-2 border-amber-200 shadow-kids'
                : 'rounded-2xl bg-white border-slate-200 shadow-card'
            }`}
          >
            <ProgressBar
              value={stats.coreCompleted}
              max={stats.coreTotal}
              label="Core path completion"
              mode={mode}
              size="lg"
            />
            {stats.allCoreDone && (
              <p className="mt-3 text-sm font-bold text-emerald-700 inline-flex items-center gap-1.5">
                <CheckCircle2 size={16} />
                All required core lessons complete! Bonus tracks are optional.
              </p>
            )}
          </div>

          {/* Completed lessons review & Adults Go Deeper notes */}
          <section className="space-y-3">
            <h2
              className={`font-extrabold text-slate-900 ${
                isKids ? 'font-display text-xl' : 'text-lg'
              }`}
            >
              Completed lessons & takeaways
            </h2>

            <div className="space-y-3">
              {completedList.map((lesson) => {
                const record = modeProgress.completedLessons[lesson.id];
                const modeData = lesson.modes[mode];
                const rewardBlock = modeData.blocks.find((b) => b.type === 'reward');
                const goDeeperBlocks = modeData.blocks.filter((b) => b.goDeeper);
                const open = expandedLessonId === lesson.id;

                return (
                  <div
                    key={lesson.id}
                    className={`border bg-white overflow-hidden ${
                      isKids
                        ? 'rounded-2xl border-2 border-emerald-200'
                        : 'rounded-2xl border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedLessonId(open ? null : lesson.id)}
                      aria-expanded={open}
                      className="touch-target w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-slate-50/70"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{modeData.title}</p>
                          <p className="text-xs text-slate-500">
                            Best quiz first-try: {record.bestScore}/{record.totalQuestions} · Badge:{' '}
                            {record.badge}
                          </p>
                        </div>
                      </div>
                      {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>

                    {open && (
                      <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 space-y-3 animate-pop-in">
                        {rewardBlock?.takeaway && (
                          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sm text-slate-800">
                            <span className="font-extrabold text-sky-800 block mb-0.5">
                              Key takeaway
                            </span>
                            {rewardBlock.takeaway}
                          </div>
                        )}

                        {!isKids &&
                          goDeeperBlocks.map((b, i) => (
                            <div
                              key={i}
                              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700"
                            >
                              <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-900 mb-1">
                                <Sparkles size={14} className="text-cyan-600" />
                                {b.goDeeper.title}
                              </span>
                              <p className="leading-relaxed">{b.goDeeper.content}</p>
                            </div>
                          ))}

                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson.id)}
                          className="touch-target text-sm font-bold text-sky-700 hover:text-sky-800 underline"
                        >
                          {isKids ? 'Replay this mission' : 'Review this lesson'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
