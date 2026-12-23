import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { LessonBlockRenderer } from './LessonBlockRenderer.jsx';
import { ProgressBar } from './ui/ProgressBar.jsx';
import { ErrorState } from './ui/ErrorState.jsx';

export function LessonPlayer({
  lesson,
  mode = 'adults',
  initialBlockIndex = 0,
  isCompleted = false,
  soundEnabled = false,
  reducedMotion = false,
  nextLesson = null,
  onSaveProgress,
  onCompleteLesson,
  onExit,
  onNextLesson,
}) {
  const modeData = lesson?.modes?.[mode];
  const blocks = useMemo(() => modeData?.blocks || [], [modeData]);
  const isKids = mode === 'kids';

  const safeStartIndex = Math.min(Math.max(0, initialBlockIndex), Math.max(0, blocks.length - 1));
  const [blockIndex, setBlockIndex] = useState(safeStartIndex);
  const [quizResult, setQuizResult] = useState(null);
  const [quizAttemptKey, setQuizAttemptKey] = useState(0);

  // Scroll to top when changing blocks
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [blockIndex, reducedMotion]);

  // Persist block progress safely so returning learner can resume
  useEffect(() => {
    if (!lesson || !modeData || isCompleted) return;
    const currentBlock = blocks[blockIndex];
    if (currentBlock && currentBlock.type !== 'reward') {
      onSaveProgress(mode, lesson.id, blockIndex);
    }
  }, [blockIndex, lesson, mode, modeData, blocks, isCompleted, onSaveProgress]);

  if (!lesson || !modeData || blocks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <ErrorState
          mode={mode}
          title="Lesson unavailable in this mode"
          description="This lesson isn’t available for your currently selected learning mode. Return to your path to pick another."
          onBack={onExit}
        />
      </div>
    );
  }

  const currentBlock = blocks[blockIndex];
  const isQuizBlock = currentBlock.type === 'quiz';
  const isRewardBlock = currentBlock.type === 'reward';

  const handleNext = () => {
    if (blockIndex + 1 < blocks.length) {
      setBlockIndex((i) => i + 1);
    }
  };

  const handleBack = () => {
    if (blockIndex > 0) {
      setBlockIndex((i) => i - 1);
    }
  };

  const handleFinishQuiz = (result) => {
    setQuizResult(result);
    const rewardBlock = blocks.find((b) => b.type === 'reward');
    onCompleteLesson(mode, lesson.id, {
      score: result.score,
      totalQuestions: result.totalQuestions,
      badge: rewardBlock?.badge || modeData.badge || { name: 'Completed', icon: lesson.icon, colour: lesson.colour },
      reviewedAnswers: result.reviewedAnswers,
    });
    const rewardIdx = blocks.findIndex((b) => b.type === 'reward');
    if (rewardIdx !== -1) {
      setBlockIndex(rewardIdx);
    } else {
      handleNext();
    }
  };

  const handleRetryQuiz = () => {
    const qIdx = blocks.findIndex((b) => b.type === 'quiz');
    if (qIdx !== -1) {
      setQuizResult(null);
      setQuizAttemptKey((k) => k + 1);
      setBlockIndex(qIdx);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Focused sticky top bar (global nav intentionally hidden during lesson) */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          isKids ? 'bg-white/95 border-amber-200' : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit lesson and save progress"
            className="touch-target inline-flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0 px-2"
          >
            <X size={21} />
          </button>

          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-500 truncate">
              {lesson.track === 'bonus' ? 'Bonus Track' : `Lesson ${lesson.number}`} ·{' '}
              {modeData.title}
            </p>
            <ProgressBar
              value={blockIndex + 1}
              max={blocks.length}
              label=""
              showValue={false}
              mode={mode}
              size="sm"
              className="mt-1"
            />
          </div>

          <span className="text-xs font-extrabold text-slate-600 tabular-nums shrink-0">
            {blockIndex + 1} / {blocks.length}
          </span>
        </div>
      </header>

      {/* Active block */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div
          key={`${blockIndex}-${quizAttemptKey}`}
          className={
            isRewardBlock
              ? ''
              : `p-5 sm:p-8 border-2 animate-pop-in ${
                  isKids
                    ? 'rounded-3xl bg-white border-amber-200 shadow-kids'
                    : 'rounded-3xl bg-white border-slate-200 shadow-card'
                }`
          }
        >
          <LessonBlockRenderer
            block={currentBlock}
            mode={mode}
            soundEnabled={soundEnabled}
            reducedMotion={reducedMotion}
            quizResult={quizResult}
            nextLessonTitle={nextLesson?.modes?.[mode]?.title || null}
            onFinishQuiz={handleFinishQuiz}
            onRetryQuiz={handleRetryQuiz}
            onNextLesson={() => nextLesson && onNextLesson(nextLesson.id)}
            onReturnPath={onExit}
          />
        </div>
      </main>

      {/* Persistent bottom controls (hidden during quiz progression and reward screen) */}
      {!isQuizBlock && !isRewardBlock && (
        <footer
          className={`sticky bottom-0 z-20 border-t backdrop-blur-md ${
            isKids ? 'bg-white/95 border-amber-200' : 'bg-white/95 border-slate-200'
          }`}
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={blockIndex === 0}
              onClick={handleBack}
              className="touch-target inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-bold text-slate-700"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              className={`touch-target inline-flex items-center gap-2 px-7 py-3 rounded-2xl text-white font-bold text-sm sm:text-base transition-colors ${
                isKids
                  ? 'bg-violet-600 hover:bg-violet-700 font-display shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              <span>
                {blocks[blockIndex + 1]?.type === 'quiz'
                  ? 'Start quiz'
                  : 'Next'}
              </span>
              <ArrowRight size={18} />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
