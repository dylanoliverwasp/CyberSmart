import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  BookOpen,
  MousePointerClick,
} from 'lucide-react';
import { LessonVisual } from './Illustrations.jsx';
import { Mascot } from './Mascot.jsx';
import { SpotTheDanger } from './SpotTheDanger.jsx';
import { ChoiceScenario } from './ChoiceScenario.jsx';
import { QuizBlock } from './QuizBlock.jsx';
import { RewardScreen } from './RewardScreen.jsx';
import { playSound } from '../utils/sound.js';

function TapRevealBlock({ block, mode, soundEnabled }) {
  const isKids = mode === 'kids';
  const [revealedIds, setRevealedIds] = useState([]);

  const toggle = (id) => {
    const wasOpen = revealedIds.includes(id);
    if (!wasOpen) {
      setRevealedIds((prev) => [...prev, id]);
      playSound('tap', soundEnabled);
    } else {
      setRevealedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-sky-100 text-sky-800 border border-sky-200 mb-2">
          <MousePointerClick size={13} />
          Tap to reveal
        </div>
        <h2
          className={`font-extrabold text-slate-900 ${
            isKids ? 'font-display text-2xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {block.title}
        </h2>
        {block.instruction && (
          <p className="text-sm sm:text-base text-slate-600 mt-1">{block.instruction}</p>
        )}
      </div>

      <div className="space-y-3">
        {(block.items || []).map((item) => {
          const open = revealedIds.includes(item.id);
          const isPositive = item.verdict === 'strong' || item.verdict === 'safe';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={open}
              className={`touch-target w-full text-left p-4 sm:p-5 border-2 transition-all duration-150 ${
                isKids ? 'rounded-2xl' : 'rounded-xl'
              } ${
                open
                  ? isPositive
                    ? 'bg-emerald-50 border-emerald-400'
                    : 'bg-amber-50 border-amber-400'
                  : 'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/30'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                  {item.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 border ${
                    open
                      ? isPositive
                        ? 'bg-emerald-200 text-emerald-900 border-emerald-300'
                        : 'bg-amber-200 text-amber-900 border-amber-300'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {open ? (
                    <>
                      {isPositive ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                      {item.badgeText}
                    </>
                  ) : (
                    'Tap to check'
                  )}
                </span>
              </div>

              {open && (
                <p className="mt-3 pt-3 border-t border-black/10 text-sm sm:text-base text-slate-800 leading-relaxed animate-pop-in">
                  {item.reveal}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-slate-500 text-right font-semibold">
        {revealedIds.length} of {(block.items || []).length} revealed
      </p>
    </div>
  );
}

function LearnBlock({ block, mode }) {
  const isKids = mode === 'kids';
  const [deeperOpen, setDeeperOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-sky-100 text-sky-800 border border-sky-200 mb-2">
          <BookOpen size={13} />
          Learn
        </div>
        <h2
          className={`font-extrabold text-slate-900 ${
            isKids ? 'font-display text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {block.title}
        </h2>
      </div>

      {block.visual && (
        <div className="py-1">
          <LessonVisual kind={block.visual} mode={mode} />
        </div>
      )}

      <p className="text-base sm:text-lg text-slate-700 leading-relaxed">{block.content}</p>

      {block.bullets && block.bullets.length > 0 && (
        <ul className="space-y-2.5">
          {block.bullets.map((b, idx) => (
            <li
              key={idx}
              className={`flex items-start gap-3 p-3.5 rounded-2xl border ${
                isKids
                  ? 'bg-amber-50/70 border-amber-200 text-slate-800'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <CheckCircle2
                size={19}
                className={`shrink-0 mt-0.5 ${isKids ? 'text-violet-600' : 'text-sky-600'}`}
              />
              <span className="text-sm sm:text-base font-medium leading-snug">{b}</span>
            </li>
          ))}
        </ul>
      )}

      {block.keyPoint && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border-2 flex items-start gap-3 ${
            isKids
              ? 'bg-violet-50 border-violet-200'
              : 'bg-sky-50 border-sky-200'
          }`}
        >
          <Lightbulb
            size={22}
            className={`shrink-0 mt-0.5 ${isKids ? 'text-violet-700' : 'text-sky-700'}`}
          />
          <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
            {block.keyPoint}
          </p>
        </div>
      )}

      {block.goDeeper && !isKids && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setDeeperOpen((v) => !v)}
            aria-expanded={deeperOpen}
            className="touch-target w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-bold text-slate-800 hover:bg-slate-50"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles size={16} className="text-cyan-600" />
              {block.goDeeper.title}
            </span>
            {deeperOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
          {deeperOpen && (
            <div className="px-4 pb-4 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-pop-in">
              {block.goDeeper.content}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function LessonBlockRenderer({
  block,
  mode,
  soundEnabled,
  reducedMotion,
  quizResult,
  nextLessonTitle,
  onFinishQuiz,
  onRetryQuiz,
  onNextLesson,
  onReturnPath,
}) {
  const isKids = mode === 'kids';

  if (!block) return null;

  switch (block.type) {
    case 'hook':
      return (
        <div className="space-y-6 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200">
            <Sparkles size={13} />
            Quick intro
          </div>

          {isKids ? (
            <div className="flex flex-col sm:flex-row items-center gap-5 bg-amber-50/70 border-2 border-amber-200 rounded-3xl p-6">
              <Mascot mood="curious" size={88} />
              <div className="space-y-2 text-center sm:text-left">
                <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900">
                  {block.emoji ? `${block.emoji} ` : ''}
                  {block.heading}
                </h2>
                <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                  {block.content}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 text-white rounded-3xl p-7 sm:p-9 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {block.heading}
              </h2>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
                {block.content}
              </p>
            </div>
          )}
        </div>
      );

    case 'learn':
      return <LearnBlock block={block} mode={mode} />;

    case 'tap_reveal':
      return <TapRevealBlock block={block} mode={mode} soundEnabled={soundEnabled} />;

    case 'spot_danger':
      return <SpotTheDanger block={block} mode={mode} soundEnabled={soundEnabled} />;

    case 'choice_scenario':
      return <ChoiceScenario block={block} mode={mode} soundEnabled={soundEnabled} />;

    case 'quiz':
      return (
        <QuizBlock
          block={block}
          mode={mode}
          soundEnabled={soundEnabled}
          onFinishQuiz={onFinishQuiz}
        />
      );

    case 'reward':
      return (
        <RewardScreen
          block={block}
          mode={mode}
          quizResult={quizResult}
          reducedMotion={reducedMotion}
          soundEnabled={soundEnabled}
          nextLessonTitle={nextLessonTitle}
          onRetryQuiz={onRetryQuiz}
          onNextLesson={onNextLesson}
          onReturnPath={onReturnPath}
        />
      );

    default:
      return null;
  }
}
