import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Volume2,
  VolumeX,
  Wind,
  Type,
  Contrast,
  ShieldCheck,
  RotateCcw,
  Trash2,
  Check,
} from 'lucide-react';
import { MODE_INFO } from '../data/curriculum.js';
import { ConfirmDialog } from './ui/ConfirmDialog.jsx';
import { SyncPanel } from './SyncPanel.jsx';

function ToggleRow({ icon: Icon, title, description, checked, onToggle, isKids }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="touch-target w-full flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-white hover:border-sky-300 transition-colors text-left"
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            checked
              ? isKids
                ? 'bg-violet-100 text-violet-700'
                : 'bg-sky-100 text-sky-700'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Icon size={19} />
        </div>
        <div>
          <p className="font-bold text-slate-900 text-sm sm:text-base">{title}</p>
          <p className="text-xs sm:text-sm text-slate-500 leading-snug">{description}</p>
        </div>
      </div>

      <span
        aria-hidden="true"
        className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
          checked ? (isKids ? 'bg-violet-600' : 'bg-sky-600') : 'bg-slate-300'
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsView({
  mode = 'adults',
  preferences,
  sync,
  onSetMode,
  onUpdatePreferences,
  onReplayOnboarding,
  onResetProgress,
}) {
  const isKids = mode === 'kids';
  const [confirmScope, setConfirmScope] = useState(null); // null | 'current' | 'all'
  const [resetNotice, setResetNotice] = useState(null);

  const handleConfirmReset = () => {
    const scope = confirmScope;
    setConfirmScope(null);
    if (scope) {
      onResetProgress(scope);
      setResetNotice(
        scope === 'all'
          ? 'Local progress and badges cleared for both modes on this device.'
          : `Local progress and badges cleared for ${MODE_INFO[mode].ageTag}.`,
      );
      window.setTimeout(() => setResetNotice(null), 4000);
    }
  };

  return (
    <div className="space-y-7 max-w-3xl animate-pop-in">
      <div>
        <h1
          className={`font-extrabold text-slate-900 tracking-tight ${
            isKids ? 'font-display text-3xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          Settings & Help
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Customise your CyberSmart experience. Changes save automatically on this device.
        </p>
      </div>

      {resetNotice && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold flex items-center gap-2"
        >
          <Check size={18} />
          <span>{resetNotice}</span>
        </div>
      )}

      {/* Mode Switch */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
          <ArrowLeftRight size={14} /> Learning mode
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {['kids', 'adults'].map((m) => {
            const info = MODE_INFO[m];
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onSetMode(m)}
                aria-pressed={active}
                className={`touch-target text-left p-4 rounded-2xl border-2 transition-all ${
                  active
                    ? m === 'kids'
                      ? 'border-violet-600 bg-violet-50 ring-2 ring-violet-100'
                      : 'border-sky-600 bg-sky-50 ring-2 ring-sky-100'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-extrabold text-slate-900 text-sm">{info.ageTag}</span>
                  {active && (
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-white ${
                        m === 'kids' ? 'bg-violet-600' : 'bg-sky-600'
                      }`}
                    >
                      <Check size={14} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">{info.description}</p>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500">
          Switching modes never mixes lesson completion, streaks or badges — each mode tracks its
          own progress separately.
        </p>
      </section>

      {/* Preferences & Accessibility */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
          Experience & Accessibility
        </h2>
        <div className="space-y-2.5">
          <ToggleRow
            icon={preferences.soundEffects ? Volume2 : VolumeX}
            title="Sound effects"
            description="Play gentle chimes when tapping clues, answering quizzes or unlocking badges (off by default)."
            checked={preferences.soundEffects}
            onToggle={() =>
              onUpdatePreferences({ soundEffects: !preferences.soundEffects })
            }
            isKids={isKids}
          />
          <ToggleRow
            icon={Wind}
            title="Reduced motion"
            description="Keep animations subtle and skip confetti celebrations."
            checked={preferences.reducedMotion}
            onToggle={() =>
              onUpdatePreferences({ reducedMotion: !preferences.reducedMotion })
            }
            isKids={isKids}
          />
          <ToggleRow
            icon={Type}
            title="Larger text"
            description="Increase reading size across lessons and buttons."
            checked={preferences.largerText}
            onToggle={() => onUpdatePreferences({ largerText: !preferences.largerText })}
            isKids={isKids}
          />
          <ToggleRow
            icon={Contrast}
            title="Stronger contrast"
            description="Boost contrast and thicken keyboard focus outlines."
            checked={preferences.highContrast}
            onToggle={() =>
              onUpdatePreferences({ highContrast: !preferences.highContrast })
            }
            isKids={isKids}
          />
        </div>
      </section>

      {/* Cross-Device Sync */}
      {sync && <SyncPanel sync={sync} mode={mode} />}

      {/* Privacy & MVP Note */}
      <section
        className={`p-5 sm:p-6 border ${
          isKids
            ? 'rounded-3xl bg-amber-50/70 border-2 border-amber-200'
            : 'rounded-2xl bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-start gap-3">
          <ShieldCheck size={22} className="text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-bold text-slate-900">Your privacy comes first</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              CyberSmart has no accounts, no sign-in forms and no personal data collection. Progress
              always saves locally in your browser. If you turn on Cross-Device Sync, only a
              one-way SHA-256 hash of your random sync code is stored alongside your learning
              progress.
            </p>
          </div>
        </div>
      </section>

      {/* Reset & Replay */}
      <section className="space-y-3 pt-2 border-t border-slate-200">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
          Help & Data
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onReplayOnboarding}
            className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm"
          >
            <RotateCcw size={16} />
            Replay onboarding
          </button>

          <button
            type="button"
            onClick={() => setConfirmScope('current')}
            className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-sm"
          >
            <Trash2 size={16} />
            Reset {isKids ? 'Kids Mode' : '15+ Mode'} progress
          </button>

          <button
            type="button"
            onClick={() => setConfirmScope('all')}
            className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-800 hover:border-rose-200 text-slate-600 font-bold text-sm"
          >
            Clear all device data
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(confirmScope)}
        destructive={true}
        title={
          confirmScope === 'all'
            ? 'Reset all progress on this device?'
            : `Reset ${MODE_INFO[mode].label} progress?`
        }
        description={
          confirmScope === 'all'
            ? 'Local progress, completed lessons, streak and badges for BOTH Kids Mode and Teens & Adults Mode will be cleared on this device. This action cannot be undone.'
            : `Local progress, completed lessons, streak and badges for ${MODE_INFO[mode].ageTag} will be cleared on this device. The other learning mode will stay untouched. This action cannot be undone.`
        }
        confirmLabel="Yes, reset progress"
        cancelLabel="Keep my progress"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmScope(null)}
      />
    </div>
  );
}
