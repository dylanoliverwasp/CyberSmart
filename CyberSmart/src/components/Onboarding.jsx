import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Link2,
  MousePointerClick,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';
import { Mascot } from './Mascot.jsx';
import { WelcomeIllustration, KidsModeArt, AdultsModeArt } from './Illustrations.jsx';
import { MODE_INFO } from '../data/curriculum.js';
import { formatSyncCode } from '../utils/sync.js';

export function OnboardingProgress({ step, total = 4, onBack }) {
  const pct = Math.round((step / total) * 100);
  return (
    <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="min-w-[84px]">
          {step > 1 ? (
            <button
              type="button"
              onClick={onBack}
              className="touch-target inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 rounded-xl px-2.5 -ml-2.5 transition-colors"
            >
              <ArrowLeft size={18} />
              <span>Back</span>
            </button>
          ) : (
            <BrandMark size={30} />
          )}
        </div>

        <span
          className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums"
          aria-live="polite"
        >
          Step {step} of {total}
        </span>

        <div className="flex items-center gap-1.5 min-w-[84px] justify-end" aria-hidden="true">
          {Array.from({ length: total }).map((_, i) => {
            const idx = i + 1;
            const active = idx === step;
            const done = idx < step;
            return (
              <span
                key={idx}
                className={`h-2.5 rounded-full transition-all duration-200 ${
                  active
                    ? 'w-7 bg-sky-600'
                    : done
                    ? 'w-2.5 bg-emerald-500'
                    : 'w-2.5 bg-slate-200'
                }`}
              />
            );
          })}
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Onboarding progress"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden"
      >
        <div
          className="h-full bg-sky-600 rounded-full transition-all duration-200 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </header>
  );
}

export function ModeCard({ info, selected, onSelect }) {
  const isKids = info.id === 'kids';

  return (
    <button
      type="button"
      onClick={() => onSelect(info.id)}
      aria-pressed={selected}
      className={`group relative w-full text-left rounded-3xl p-5 sm:p-6 border-2 transition-all duration-200 focus-visible:outline-none ${
        selected
          ? isKids
            ? 'border-violet-600 bg-violet-50/70 shadow-kids ring-4 ring-violet-100'
            : 'border-sky-600 bg-sky-50/60 shadow-soft ring-4 ring-sky-100'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-card'
      }`}
    >
      {/* Clear non-colour-only selected badge */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold tracking-wide ${
            isKids
              ? 'bg-amber-100 text-amber-900 border border-amber-200'
              : 'bg-slate-900 text-white'
          }`}
        >
          {info.ageTag}
        </span>
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
            selected
              ? isKids
                ? 'bg-violet-600 border-violet-600 text-white'
                : 'bg-sky-600 border-sky-600 text-white'
              : 'border-slate-300 bg-white text-transparent'
          }`}
        >
          <Check size={16} strokeWidth={3} />
        </span>
      </div>

      <div className="mb-4">{isKids ? <KidsModeArt /> : <AdultsModeArt />}</div>

      <p className="text-sm sm:text-base font-semibold text-slate-800 mb-3 leading-snug">
        {info.description}
      </p>

      <ul className="space-y-1.5">
        {info.features.map((feat, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
            <Check
              size={16}
              className={`shrink-0 mt-0.5 ${
                isKids ? 'text-violet-600' : 'text-sky-600'
              }`}
            />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      {selected && (
        <p
          className={`mt-4 pt-3 border-t text-xs font-extrabold uppercase tracking-wider ${
            isKids
              ? 'border-violet-200 text-violet-700'
              : 'border-sky-200 text-sky-700'
          }`}
        >
          Selected experience
        </p>
      )}
    </button>
  );
}

export function Onboarding({ initialMode = null, initialPrefs, sync = null, onComplete, onSynced }) {
  const [step, setStep] = useState(1);
  const [selectedMode, setSelectedMode] = useState(initialMode);
  const [soundEffects, setSoundEffects] = useState(Boolean(initialPrefs?.soundEffects));
  const [reducedMotion, setReducedMotion] = useState(Boolean(initialPrefs?.reducedMotion));
  const [showRestore, setShowRestore] = useState(false);
  const [restoreCode, setRestoreCode] = useState('');
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [restoreError, setRestoreError] = useState(null);

  const handleRestore = async (e) => {
    e.preventDefault();
    if (!sync) return;
    setRestoreBusy(true);
    setRestoreError(null);
    try {
      await sync.link(restoreCode);
      if (onSynced) onSynced();
    } catch (err) {
      setRestoreError(err?.message || 'Could not find progress for that sync code.');
    } finally {
      setRestoreBusy(false);
    }
  };

  const goBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleFinish = () => {
    if (!selectedMode) return;
    onComplete(selectedMode, {
      soundEffects,
      reducedMotion,
    });
  };

  const isKidsSelected = selectedMode === 'kids';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        step === 4 && isKidsSelected ? 'bg-kids-canvas mode-kids' : 'bg-adult-canvas'
      }`}
    >
      <OnboardingProgress step={step} total={4} onBack={goBack} />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        {/* SCREEN 1 — Welcome to CyberSmart */}
        {step === 1 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 items-center animate-pop-in">
            <div className="order-2 md:order-1 text-center md:text-left">
              <div className="hidden md:block mb-5">
                <BrandMark size={38} />
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-4">
                Your digital world. <span className="text-sky-600">Your rules.</span>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6 max-w-md mx-auto md:mx-0">
                Learn to spot online tricks, protect your information and make smarter choices —
                one quick challenge at a time.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-center md:justify-start">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="touch-target inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base shadow-soft transition-colors"
                >
                  Let’s get started
                  <ArrowRight size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="touch-target inline-flex items-center justify-center px-5 py-3.5 rounded-2xl text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 font-bold text-sm transition-colors"
                >
                  Skip introduction
                </button>
              </div>

              {sync?.configured && (
                <div className="mt-5 max-w-md mx-auto md:mx-0">
                  {!showRestore ? (
                    <button
                      type="button"
                      onClick={() => setShowRestore(true)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-2"
                    >
                      <Link2 size={14} />
                      Already have a sync code from another device?
                    </button>
                  ) : (
                    <form
                      onSubmit={handleRestore}
                      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-card space-y-2.5 text-left animate-pop-in"
                    >
                      <p className="text-xs font-bold text-slate-700">
                        Enter your 16-character sync code to restore progress:
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={restoreCode}
                          onChange={(e) => setRestoreCode(formatSyncCode(e.target.value))}
                          placeholder="ABCD-EFGH-JKLM-NPQR"
                          maxLength={19}
                          aria-label="Sync code"
                          className="touch-target flex-1 px-3 py-2 rounded-xl border-2 border-slate-200 focus:border-sky-500 font-mono text-sm uppercase tracking-wider bg-slate-50"
                        />
                        <button
                          type="submit"
                          disabled={restoreBusy || restoreCode.replace(/[^A-Z0-9]/gi, '').length < 16}
                          className="touch-target px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white font-bold text-sm shrink-0"
                        >
                          {restoreBusy ? 'Checking…' : 'Restore'}
                        </button>
                      </div>
                      {restoreError && (
                        <p role="alert" className="text-xs font-semibold text-amber-800">
                          {restoreError}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setShowRestore(false);
                          setRestoreError(null);
                        }}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            <div className="order-1 md:order-2 flex justify-center">
              <WelcomeIllustration className="w-56 sm:w-72 md:w-full max-w-[340px]" />
            </div>
          </section>
        )}

        {/* SCREEN 2 — Discover how it works */}
        {step === 2 && (
          <section className="animate-pop-in">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                Learn it. Try it. Make it a habit.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Short lessons turn real-life online situations into simple skills you can use every
                day.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-8">
              {[
                {
                  num: '1',
                  title: 'Learn',
                  desc: 'Understand one online safety idea with a short visual explanation.',
                  icon: BookOpen,
                  chip: 'bg-sky-100 text-sky-700',
                },
                {
                  num: '2',
                  title: 'Try',
                  desc: 'Practise with a realistic message, choice or tap-to-reveal activity.',
                  icon: MousePointerClick,
                  chip: 'bg-violet-100 text-violet-700',
                },
                {
                  num: '3',
                  title: 'Prove it',
                  desc: 'Answer a quick quiz, get feedback and earn a reward.',
                  icon: Trophy,
                  chip: 'bg-emerald-100 text-emerald-700',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.num}
                    className="bg-white rounded-3xl p-6 border border-slate-200 shadow-card flex md:flex-col items-start gap-4"
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="w-8 h-8 rounded-full bg-slate-900 text-white text-sm font-extrabold flex items-center justify-center">
                        {item.num}
                      </span>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.chip}`}>
                        <Icon size={24} />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 mb-1">{item.title}</h2>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base shadow-soft transition-colors"
              >
                Continue
                <ArrowRight size={19} />
              </button>
            </div>
          </section>
        )}

        {/* SCREEN 3 — Choose your learning mode */}
        {step === 3 && (
          <section className="animate-pop-in">
            <div className="text-center max-w-2xl mx-auto mb-7">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                Choose your CyberSmart experience.
              </h1>
              <p className="text-base sm:text-lg text-slate-600">
                Pick the learning style that feels right. You can switch modes later.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-7">
              <ModeCard
                info={MODE_INFO.kids}
                selected={selectedMode === 'kids'}
                onSelect={setSelectedMode}
              />
              <ModeCard
                info={MODE_INFO.adults}
                selected={selectedMode === 'adults'}
                onSelect={setSelectedMode}
              />
            </div>

            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                disabled={!selectedMode}
                onClick={() => setStep(4)}
                className="touch-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-base shadow-soft transition-colors"
              >
                Continue with selected mode
                <ArrowRight size={19} />
              </button>
              <p className="text-xs text-slate-500 text-center">
                No account, name or date of birth needed — progress stays privately on this device.
              </p>
            </div>
          </section>
        )}

        {/* SCREEN 4 — Make it yours and start */}
        {step === 4 && (
          <section className="max-w-xl mx-auto w-full text-center animate-pop-in">
            {isKidsSelected ? (
              <div className="bg-white rounded-3xl p-7 sm:p-9 border-2 border-amber-200 shadow-kids">
                <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-200 mb-5">
                  {MODE_INFO.kids.ageTag}
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-black text-slate-900 mb-5">
                  Ready for your first mission?
                </h1>

                <div className="flex justify-center mb-6">
                  <Mascot
                    mood="celebrate"
                    size={96}
                    message="I’ll be your learning buddy. Let’s spot the tricks together!"
                  />
                </div>

                {/* Optional sound effects toggle (default OFF) */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={soundEffects}
                  onClick={() => setSoundEffects((v) => !v)}
                  className="touch-target w-full flex items-center justify-between gap-4 p-4 rounded-2xl border-2 border-slate-200 hover:border-violet-300 bg-slate-50 transition-colors mb-7 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        soundEffects
                          ? 'bg-violet-100 text-violet-700'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {soundEffects ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">Sound effects (optional)</p>
                      <p className="text-xs text-slate-500">Gentle chimes for answers & rewards</p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                      soundEffects ? 'bg-violet-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        soundEffects ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="touch-target w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-display font-extrabold text-lg shadow-md transition-colors"
                  >
                    Start learning
                    <ArrowRight size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="touch-target w-full py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    Back to mode selection
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200 shadow-soft">
                <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-slate-900 text-white mb-5">
                  {MODE_INFO.adults.ageTag}
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                  Build safer digital habits, one lesson at a time.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 mb-7">
                  Practical lessons. Realistic scenarios. Useful takeaways.
                </p>

                {/* Optional reduced-motion toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={reducedMotion}
                  onClick={() => setReducedMotion((v) => !v)}
                  className="touch-target w-full flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 hover:border-sky-300 bg-slate-50 transition-colors mb-7 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        reducedMotion ? 'bg-sky-100 text-sky-700' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <Wind size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">Reduced motion (optional)</p>
                      <p className="text-xs text-slate-500">
                        Keep transitions calm and skip celebration confetti
                      </p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                      reducedMotion ? 'bg-sky-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        reducedMotion ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="touch-target w-full inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base shadow-sm transition-colors"
                  >
                    Start learning
                    <ArrowRight size={19} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="touch-target w-full py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    Back to mode selection
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
