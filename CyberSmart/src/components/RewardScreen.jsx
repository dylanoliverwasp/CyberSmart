import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { BadgeIcon } from './ui/BadgeIcon.jsx';
import { Mascot } from './Mascot.jsx';
import { playSound } from '../utils/sound.js';

const CONFETTI_COLOURS = ['#FACC15', '#38BDF8', '#7C3AED', '#10B981', '#F472B6', '#FB923C'];

export function BadgeReveal({ badge, mode, reducedMotion = false }) {
  const [showConfetti, setShowConfetti] = useState(!reducedMotion);
  const isKids = mode === 'kids';

  useEffect(() => {
    if (reducedMotion) {
      setShowConfetti(false);
      return;
    }
    const timer = window.setTimeout(() => setShowConfetti(false), 2600);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <div className="relative flex flex-col items-center py-4 overflow-hidden">
      {showConfetti && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-60 overflow-hidden"
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="absolute top-0 w-2.5 h-4 rounded-sm animate-confetti-fall"
              style={{
                left: `${5 + ((i * 5.2) % 90)}%`,
                backgroundColor: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
                animationDelay: `${(i % 6) * 80}ms`,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 animate-pop-in">
        <BadgeIcon
          icon={badge?.icon || 'shield'}
          colour={badge?.colour || 'sky'}
          mode={mode}
          earned={true}
          size="lg"
        />
      </div>

      <p
        className={`mt-3 text-xs font-extrabold uppercase tracking-wider ${
          isKids ? 'text-violet-700' : 'text-sky-700'
        }`}
      >
        {isKids ? 'New sticker badge!' : 'Achievement earned'}
      </p>
      <p
        className={`font-extrabold text-slate-900 mt-0.5 ${
          isKids ? 'font-display text-xl' : 'text-lg'
        }`}
      >
        {badge?.name || 'CyberSmart Badge'}
      </p>

      {showConfetti && (
        <button
          type="button"
          onClick={() => setShowConfetti(false)}
          className="mt-2 text-xs font-semibold text-slate-500 hover:text-slate-800 underline"
        >
          Skip animation
        </button>
      )}
    </div>
  );
}

export function RewardScreen({
  block,
  mode = 'adults',
  quizResult = null,
  reducedMotion = false,
  soundEnabled = false,
  nextLessonTitle = null,
  onRetryQuiz,
  onNextLesson,
  onReturnPath,
}) {
  const isKids = mode === 'kids';
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    playSound('reward', soundEnabled);
  }, [soundEnabled]);

  const totalQ = quizResult?.totalQuestions || 0;
  const firstTryScore = quizResult?.score ?? totalQ;
  const reviewedAnswers = quizResult?.reviewedAnswers || [];

  const scoreLabel =
    totalQ > 0
      ? firstTryScore === totalQ
        ? isKids
          ? `${firstTryScore}/${totalQ} on the first try — superstar!`
          : `${firstTryScore}/${totalQ} first-try accuracy`
        : isKids
        ? `Practised all ${totalQ} questions — ${firstTryScore} first try!`
        : `Completed ${totalQ} questions (${firstTryScore} first try)`
      : 'Lesson completed';

  return (
    <div
      className={`rounded-3xl p-6 sm:p-8 border-2 text-center space-y-6 animate-pop-in ${
        isKids
          ? 'bg-white border-amber-200 shadow-kids'
          : 'bg-white border-slate-200 shadow-soft'
      }`}
    >
      <BadgeReveal badge={block.badge} mode={mode} reducedMotion={reducedMotion} />

      <div>
        <h2
          className={`font-extrabold text-slate-900 ${
            isKids ? 'font-display text-3xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          {block.headline}
        </h2>
        <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-lg mx-auto leading-relaxed">
          {block.summary}
        </p>

        <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
          <CheckCircle2 size={17} />
          <span>{scoreLabel}</span>
        </div>
      </div>

      {isKids && (
        <div className="flex justify-center">
          <Mascot
            mood="celebrate"
            size={68}
            message="Every question you practised made your cyber superpowers stronger!"
          />
        </div>
      )}

      {/* One practical Remember this takeaway */}
      <div
        className={`text-left rounded-2xl p-5 border ${
          isKids
            ? 'bg-amber-50 border-amber-200'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <p
          className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider mb-1.5 ${
            isKids ? 'text-amber-800' : 'text-sky-700'
          }`}
        >
          <Sparkles size={13} />
          Remember this
        </p>
        <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
          {block.takeaway}
        </p>
      </div>

      {block.nextTeaser && (
        <p className="text-sm text-slate-600 italic">{block.nextTeaser}</p>
      )}

      {/* Review answers drawer */}
      {reviewedAnswers.length > 0 && (
        <div className="text-left">
          <button
            type="button"
            onClick={() => setShowReview((v) => !v)}
            className="touch-target w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-bold text-slate-800"
          >
            <span className="inline-flex items-center gap-2">
              <ClipboardCheck size={17} className="text-sky-600" />
              Review answers ({reviewedAnswers.length})
            </span>
            {showReview ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>

          {showReview && (
            <ul className="mt-3 space-y-2.5 animate-pop-in">
              {reviewedAnswers.map((item, idx) => (
                <li
                  key={item.questionId || idx}
                  className="p-4 rounded-xl bg-white border border-slate-200 text-sm"
                >
                  <p className="font-bold text-slate-900 mb-1">
                    {idx + 1}. {item.question}
                  </p>
                  <p className="text-emerald-700 font-semibold mb-1">
                    Best answer: {item.correctAnswer}
                  </p>
                  <p className="text-slate-600 leading-relaxed">{item.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
        {nextLessonTitle ? (
          <button
            type="button"
            onClick={onNextLesson}
            className={`touch-target inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-white font-bold text-base transition-colors ${
              isKids
                ? 'bg-violet-600 hover:bg-violet-700 shadow-sm'
                : 'bg-slate-900 hover:bg-slate-800'
            }`}
          >
            Next lesson
            <ArrowRight size={19} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onReturnPath}
            className={`touch-target inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-white font-bold text-base transition-colors ${
              isKids
                ? 'bg-violet-600 hover:bg-violet-700 shadow-sm'
                : 'bg-slate-900 hover:bg-slate-800'
            }`}
          >
            Back to {isKids ? 'Missions' : 'Learning Path'}
            <ArrowRight size={19} />
          </button>
        )}

        {onRetryQuiz && (
          <button
            type="button"
            onClick={onRetryQuiz}
            className="touch-target inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm"
          >
            <RotateCcw size={16} /> Retry quiz
          </button>
        )}
      </div>

      {nextLessonTitle && (
        <button
          type="button"
          onClick={onReturnPath}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 underline"
        >
          Return to {isKids ? 'Missions' : 'Learning Path'}
        </button>
      )}
    </div>
  );
}
