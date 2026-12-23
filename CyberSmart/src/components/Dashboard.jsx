import React from 'react';
import {
  ArrowRight,
  Award,
  Clock,
  Flame,
  Sparkles,
  CheckCircle2,
  Map,
} from 'lucide-react';
import { Mascot } from './Mascot.jsx';
import { ProgressBar } from './ui/ProgressBar.jsx';
import { BadgeIcon } from './ui/BadgeIcon.jsx';
import {
  getLessonStatus,
  getPathStats,
  getRecommendedLesson,
} from '../data/curriculum.js';

export function Dashboard({
  mode = 'adults',
  lessons,
  modeProgress,
  onOpenLesson,
  onNavigate,
}) {
  const isKids = mode === 'kids';
  const stats = getPathStats(lessons, modeProgress);
  const recommended = getRecommendedLesson(lessons, modeProgress);
  const recStatus = recommended ? getLessonStatus(recommended.id, modeProgress) : 'not_started';
  const recData = recommended?.modes?.[mode];
  const recentBadges = [...modeProgress.badges].reverse().slice(0, 3);
  const streakCount = modeProgress.streak?.count || 0;
  const hasAnyProgress = stats.totalCompleted > 0 || Object.keys(modeProgress.inProgress).length > 0;

  return (
    <div className="space-y-6 sm:space-y-8 animate-pop-in">
      {/* Greeting header */}
      {isKids ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Mascot
            mood={stats.allDone ? 'celebrate' : hasAnyProgress ? 'happy' : 'curious'}
            size={76}
            message={
              stats.allDone
                ? 'Woohoo! You finished every mission! Replay any time for fun.'
                : stats.allCoreDone
                ? 'Core missions complete! Ready to try your bonus track?'
                : hasAnyProgress
                ? 'Welcome back, hero! Ready for your next mission?'
                : 'Hi! Ready to spot sneaky online tricks together?'
            }
          />
          <div className="inline-flex items-center gap-2 self-start sm:self-center px-4 py-2 rounded-2xl bg-amber-100 border-2 border-amber-200 text-amber-900 font-extrabold text-sm">
            <Flame size={18} className="text-orange-500" />
            <span>
              {streakCount > 0
                ? `${streakCount}-day streak!`
                : 'Start your streak today'}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700 mb-1">
              Teens & Adults · Ages 15+
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {stats.allDone
                ? 'All modules completed'
                : hasAnyProgress
                ? 'Welcome back'
                : 'Your online safety starting point'}
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 self-start px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700">
            <Flame size={16} className={streakCount > 0 ? 'text-amber-600' : 'text-slate-400'} />
            <span>
              {streakCount > 0 ? `${streakCount}-day streak` : 'No streak yet'}
            </span>
          </div>
        </div>
      )}

      {/* Primary Hero Action Card — always above the fold */}
      {recommended && recData && (
        <section
          className={`relative overflow-hidden p-6 sm:p-8 border-2 ${
            isKids
              ? 'rounded-3xl bg-gradient-to-br from-violet-600 to-sky-500 border-violet-700/20 text-white shadow-kids'
              : 'rounded-3xl bg-slate-900 border-slate-800 text-white shadow-soft'
          }`}
        >
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                    isKids
                      ? 'bg-amber-300 text-slate-900'
                      : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                  }`}
                >
                  <Sparkles size={12} />
                  {stats.allDone
                    ? 'Review recommended'
                    : recStatus === 'in_progress'
                    ? 'Continue where you left off'
                    : stats.allCoreDone
                    ? 'Optional bonus track'
                    : hasAnyProgress
                    ? isKids
                      ? 'Next mission'
                      : 'Recommended next'
                    : isKids
                    ? 'Your first mission'
                    : 'Start here'}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/80">
                  <Clock size={13} />
                  About {recommended.estimatedMinutes} mins
                </span>
              </div>

              <h2
                className={`font-extrabold tracking-tight mb-2 ${
                  isKids ? 'font-display text-2xl sm:text-3xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {recData.title}
              </h2>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                {recData.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenLesson(recommended.id)}
              className={`touch-target shrink-0 inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-extrabold text-base transition-transform hover:-translate-y-0.5 ${
                isKids
                  ? 'bg-amber-300 hover:bg-amber-200 text-slate-900 font-display text-lg shadow-md'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              <span>
                {recStatus === 'in_progress'
                  ? 'Resume lesson'
                  : stats.allDone
                  ? 'Review lesson'
                  : isKids
                  ? 'Start mission'
                  : 'Continue learning'}
              </span>
              <ArrowRight size={19} />
            </button>
          </div>
        </section>
      )}

      {/* Focused 2-card summary (no metric clutter) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {/* Progress card */}
        <div
          className={`p-5 sm:p-6 border ${
            isKids
              ? 'rounded-3xl bg-white border-2 border-amber-200 shadow-kids'
              : 'rounded-2xl bg-white border-slate-200 shadow-card'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2
              className={`font-bold text-slate-900 ${
                isKids ? 'font-display text-lg' : 'text-base'
              }`}
            >
              {isKids ? 'Your journey progress' : 'Core path progress'}
            </h2>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {stats.coreCompleted} of {stats.coreTotal} core lessons
            </span>
          </div>

          <ProgressBar
            value={stats.coreCompleted}
            max={stats.coreTotal}
            label={stats.allCoreDone ? 'Core path complete!' : 'Lessons completed'}
            mode={mode}
            size={isKids ? 'lg' : 'md'}
          />

          {stats.bonusTotal > 0 && (
            <p className="text-xs text-slate-500 mt-3">
              Optional bonus tracks: <strong className="text-slate-700">{stats.bonusCompleted}</strong> of{' '}
              {stats.bonusTotal} explored.
            </p>
          )}

          <button
            type="button"
            onClick={() => onNavigate('path')}
            className={`touch-target mt-4 inline-flex items-center gap-1.5 text-sm font-bold ${
              isKids ? 'text-violet-700 hover:text-violet-800' : 'text-sky-700 hover:text-sky-800'
            }`}
          >
            <Map size={16} />
            View full {isKids ? 'mission map' : 'learning path'}
            <ArrowRight size={15} />
          </button>
        </div>

        {/* Recent achievements / sticker preview */}
        <div
          className={`p-5 sm:p-6 border ${
            isKids
              ? 'rounded-3xl bg-white border-2 border-amber-200 shadow-kids'
              : 'rounded-2xl bg-white border-slate-200 shadow-card'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2
              className={`font-bold text-slate-900 ${
                isKids ? 'font-display text-lg' : 'text-base'
              }`}
            >
              {isKids ? 'Recent stickers' : 'Recent achievements'}
            </h2>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {modeProgress.badges.length} earned
            </span>
          </div>

          {recentBadges.length === 0 ? (
            <div className="flex items-center gap-3.5 py-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                <Award size={24} />
              </div>
              <p className="text-sm text-slate-600 leading-snug">
                Your learning journey starts here — finish your first lesson to unlock your first{' '}
                {isKids ? 'sticker badge!' : 'achievement.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {recentBadges.map((b) => (
                <div
                  key={b.lessonId}
                  className={`flex items-center gap-2.5 pr-3 pl-1.5 py-1.5 border ${
                    isKids
                      ? 'rounded-2xl bg-amber-50/60 border-amber-200'
                      : 'rounded-xl bg-slate-50 border-slate-200'
                  }`}
                >
                  <BadgeIcon icon={b.icon} colour={b.colour} mode={mode} size="sm" earned={true} />
                  <span className="text-xs font-bold text-slate-800">{b.name}</span>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('badges')}
            className={`touch-target mt-4 inline-flex items-center gap-1.5 text-sm font-bold ${
              isKids ? 'text-violet-700 hover:text-violet-800' : 'text-sky-700 hover:text-sky-800'
            }`}
          >
            <Award size={16} />
            View all {isKids ? 'badges' : 'achievements'}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Completed path banner */}
      {stats.allCoreDone && (
        <div className="rounded-2xl p-5 bg-emerald-50 border-2 border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-emerald-950">
                {stats.allDone
                  ? 'You’ve completed every lesson in this mode!'
                  : 'Core Path complete — no more required lessons!'}
              </p>
              <p className="text-sm text-emerald-900/80">
                {stats.allDone
                  ? 'Feel free to revisit any scenario or switch modes to explore more.'
                  : 'Optional bonus tracks are ready whenever you’d like to explore further.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('path')}
            className="touch-target shrink-0 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
          >
            {stats.allDone ? 'Review lessons' : 'See bonus tracks'}
          </button>
        </div>
      )}
    </div>
  );
}
