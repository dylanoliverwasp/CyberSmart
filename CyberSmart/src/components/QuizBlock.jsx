import React, { useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  HelpCircle,
  Trophy,
  Lightbulb,
} from 'lucide-react';
import { Mascot } from './Mascot.jsx';
import { playSound } from '../utils/sound.js';

export function AnswerOption({
  label,
  index,
  selected,
  state, // 'idle' | 'correct' | 'retry' | 'dimmed'
  disabled,
  isKids,
  onSelect,
}) {
  const letter = String.fromCharCode(65 + index);

  const classes =
    state === 'correct'
      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200'
      : state === 'retry'
      ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-200'
      : state === 'dimmed'
      ? 'border-slate-200 bg-slate-50 text-slate-500 opacity-70'
      : selected
      ? 'border-sky-500 bg-sky-50 text-slate-900'
      : 'border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50/30 text-slate-900';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(index)}
      aria-pressed={selected}
      className={`touch-target w-full text-left flex items-center gap-3.5 p-4 sm:p-5 border-2 transition-all duration-150 ${
        isKids ? 'rounded-2xl' : 'rounded-xl'
      } ${classes} ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
    >
      <span
        className={`w-8 h-8 rounded-full font-extrabold text-sm flex items-center justify-center shrink-0 ${
          state === 'correct'
            ? 'bg-emerald-600 text-white'
            : state === 'retry'
            ? 'bg-amber-500 text-white'
            : isKids
            ? 'bg-amber-100 text-amber-900'
            : 'bg-slate-100 text-slate-700'
        }`}
      >
        {state === 'correct' ? <CheckCircle2 size={18} /> : letter}
      </span>
      <span className="text-sm sm:text-base font-semibold leading-snug">{label}</span>
    </button>
  );
}

export function QuizQuestion({
  question,
  questionIndex,
  totalQuestions,
  mode,
  soundEnabled,
  onSolved,
}) {
  const isKids = mode === 'kids';
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);

  const isCorrect = selectedIndex === question.correctIndex;
  const isAnsweredWrong = selectedIndex !== null && !isCorrect;

  const handleSelect = (idx) => {
    if (isCorrect) return;
    setSelectedIndex(idx);
    if (idx === question.correctIndex) {
      playSound('correct', soundEnabled);
    } else {
      setHadWrongAttempt(true);
      playSound('gentle', soundEnabled);
    }
  };

  const handleRetry = () => {
    setSelectedIndex(null);
  };

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
            isKids ? 'bg-violet-100 text-violet-800' : 'bg-sky-100 text-sky-800'
          }`}
        >
          <Trophy size={13} />
          Question {questionIndex + 1} of {totalQuestions}
        </span>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: totalQuestions }).map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all ${
                i === questionIndex
                  ? isKids
                    ? 'w-6 bg-violet-600'
                    : 'w-6 bg-sky-600'
                  : i < questionIndex
                  ? 'w-2 bg-emerald-500'
                  : 'w-2 bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      <h3
        className={`font-extrabold text-slate-900 leading-snug ${
          isKids ? 'font-display text-xl sm:text-2xl' : 'text-lg sm:text-xl'
        }`}
      >
        {question.question}
      </h3>

      <div className="space-y-2.5">
        {question.options.map((opt, i) => {
          let state = 'idle';
          if (selectedIndex !== null) {
            if (isCorrect && i === question.correctIndex) state = 'correct';
            else if (isCorrect && i !== question.correctIndex) state = 'dimmed';
            else if (i === selectedIndex) state = 'retry';
          }
          return (
            <AnswerOption
              key={i}
              label={opt}
              index={i}
              selected={selectedIndex === i}
              state={state}
              disabled={isCorrect}
              isKids={isKids}
              onSelect={handleSelect}
            />
          );
        })}
      </div>

      {/* Feedback */}
      {isAnsweredWrong && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl p-4 sm:p-5 bg-amber-50 border-2 border-amber-300 animate-pop-in space-y-3"
        >
          <div className="flex items-start gap-3">
            {isKids ? (
              <Mascot mood="encouraging" size={50} />
            ) : (
              <HelpCircle size={22} className="text-amber-700 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-extrabold text-amber-950 text-sm sm:text-base">
                {isKids ? 'Almost! Give it another go.' : 'Not the safest option — try again.'}
              </p>
              <p className="text-sm text-amber-900/90 mt-1 leading-relaxed">
                Think back to the rule we just practised and pick another answer. Mistakes are how
                habits stick!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="touch-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-amber-300 text-amber-900 font-bold text-sm hover:bg-amber-100"
          >
            <RotateCcw size={15} /> Try again
          </button>
        </div>
      )}

      {isCorrect && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl p-4 sm:p-5 bg-emerald-50 border-2 border-emerald-300 animate-pop-in space-y-4"
        >
          <div className="flex items-start gap-3">
            {isKids ? (
              <Mascot mood="celebrate" size={52} />
            ) : (
              <Lightbulb size={22} className="text-emerald-700 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-extrabold text-emerald-950 text-sm sm:text-base">
                {isKids ? 'Nailed it! Here’s why:' : 'Correct — here’s why:'}
              </p>
              <p className="text-sm sm:text-base text-emerald-900/90 mt-1 leading-relaxed">
                {question.explanation}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onSolved({
                questionId: question.id,
                question: question.question,
                correctAnswer: question.options[question.correctIndex],
                explanation: question.explanation,
                firstTry: !hadWrongAttempt,
              })
            }
            className={`touch-target inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm sm:text-base text-white transition-colors ${
              isKids ? 'bg-violet-600 hover:bg-violet-700' : 'bg-slate-900 hover:bg-slate-800'
            }`}
          >
            {questionIndex + 1 < totalQuestions ? 'Next question' : 'See my results'}
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

export function QuizBlock({ block, mode = 'adults', soundEnabled = false, onFinishQuiz }) {
  const questions = block.questions || [];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [results, setResults] = useState([]);

  const handleSolved = (answerRecord) => {
    const nextResults = [...results, answerRecord];
    setResults(nextResults);

    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      const firstTryCount = nextResults.filter((r) => r.firstTry).length;
      onFinishQuiz({
        score: firstTryCount,
        totalQuestions: questions.length,
        reviewedAnswers: nextResults,
      });
    }
  };

  if (questions.length === 0) {
    return null;
  }

  return (
    <div>
      <QuizQuestion
        key={questions[currentIdx].id || currentIdx}
        question={questions[currentIdx]}
        questionIndex={currentIdx}
        totalQuestions={questions.length}
        mode={mode}
        soundEnabled={soundEnabled}
        onSolved={handleSolved}
      />
    </div>
  );
}
