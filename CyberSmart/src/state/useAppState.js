import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'cybersmart_mvp_state_v1';

function createEmptyModeProgress() {
  return {
    completedLessons: {}, // { [lessonId]: { completedAt, bestScore, lastScore, totalQuestions, badge, reviewedAnswers } }
    inProgress: {},       // { [lessonId]: { blockIndex, updatedAt, quizAnswers, spottedIds } }
    badges: [],           // array of { lessonId, name, earnedAt, icon, colour }
    streak: {
      count: 0,
      lastActiveDate: null, // YYYY-MM-DD
    },
    lastLessonId: null,
  };
}

function getSystemReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function createInitialState() {
  return {
    onboardingComplete: false,
    mode: null, // 'kids' | 'adults'
    preferences: {
      soundEffects: false, // Default strictly OFF
      reducedMotion: getSystemReducedMotion(),
      largerText: false,
      highContrast: false,
    },
    progress: {
      kids: createEmptyModeProgress(),
      adults: createEmptyModeProgress(),
    },
  };
}

function loadState() {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    return {
      onboardingComplete: Boolean(parsed.onboardingComplete),
      mode: parsed.mode === 'kids' || parsed.mode === 'adults' ? parsed.mode : null,
      preferences: {
        soundEffects: Boolean(parsed.preferences?.soundEffects),
        reducedMotion:
          typeof parsed.preferences?.reducedMotion === 'boolean'
            ? parsed.preferences.reducedMotion
            : base.preferences.reducedMotion,
        largerText: Boolean(parsed.preferences?.largerText),
        highContrast: Boolean(parsed.preferences?.highContrast),
      },
      progress: {
        kids: {
          ...createEmptyModeProgress(),
          ...(parsed.progress?.kids || {}),
          completedLessons: parsed.progress?.kids?.completedLessons || {},
          inProgress: parsed.progress?.kids?.inProgress || {},
          badges: Array.isArray(parsed.progress?.kids?.badges) ? parsed.progress.kids.badges : [],
          streak: parsed.progress?.kids?.streak || { count: 0, lastActiveDate: null },
        },
        adults: {
          ...createEmptyModeProgress(),
          ...(parsed.progress?.adults || {}),
          completedLessons: parsed.progress?.adults?.completedLessons || {},
          inProgress: parsed.progress?.adults?.inProgress || {},
          badges: Array.isArray(parsed.progress?.adults?.badges) ? parsed.progress.adults.badges : [],
          streak: parsed.progress?.adults?.streak || { count: 0, lastActiveDate: null },
        },
      },
    };
  } catch {
    return createInitialState();
  }
}

function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isYesterday(prevKey, currKey) {
  if (!prevKey) return false;
  const prev = new Date(`${prevKey}T00:00:00`);
  const curr = new Date(`${currKey}T00:00:00`);
  const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
  return diffDays === 1;
}

function updateStreak(prevStreak) {
  const today = todayKey();
  if (prevStreak.lastActiveDate === today) {
    return { count: Math.max(1, prevStreak.count || 1), lastActiveDate: today };
  }
  if (isYesterday(prevStreak.lastActiveDate, today)) {
    return { count: (prevStreak.count || 0) + 1, lastActiveDate: today };
  }
  return { count: 1, lastActiveDate: today };
}

export function useAppState() {
  const [state, setState] = useState(() => loadState());

  // Persist app state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota/privacy mode errors gracefully
    }
  }, [state]);

  // Apply accessibility classes to <html>
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('reduced-motion', Boolean(state.preferences.reducedMotion));
    html.classList.toggle('text-large', Boolean(state.preferences.largerText));
    html.classList.toggle('high-contrast', Boolean(state.preferences.highContrast));
  }, [state.preferences]);

  // ---------- Standard app state actions ----------

  const completeOnboarding = useCallback((selectedMode, extraPrefs = {}) => {
    setState((prev) => ({
      ...prev,
      onboardingComplete: true,
      mode: selectedMode,
      preferences: {
        ...prev.preferences,
        ...extraPrefs,
      },
    }));
  }, []);

  const setMode = useCallback((newMode) => {
    if (newMode !== 'kids' && newMode !== 'adults') return;
    setState((prev) => ({
      ...prev,
      mode: newMode,
    }));
  }, []);

  const updatePreferences = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...patch,
      },
    }));
  }, []);

  const replayOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      onboardingComplete: false,
    }));
  }, []);

  const saveLessonProgress = useCallback((mode, lessonId, blockIndex, extra = {}) => {
    setState((prev) => {
      const modeProg = prev.progress[mode];
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [mode]: {
            ...modeProg,
            lastLessonId: lessonId,
            inProgress: {
              ...modeProg.inProgress,
              [lessonId]: {
                ...(modeProg.inProgress[lessonId] || {}),
                blockIndex,
                ...extra,
                updatedAt: new Date().toISOString(),
              },
            },
          },
        },
      };
    });
  }, []);

  const completeLesson = useCallback(
    (mode, lessonId, { score, totalQuestions, badge, reviewedAnswers = [] }) => {
      setState((prev) => {
        const modeProg = prev.progress[mode];
        const existing = modeProg.completedLessons[lessonId];
        const bestScore = existing ? Math.max(existing.bestScore, score) : score;
        const alreadyHasBadge = modeProg.badges.some((b) => b.lessonId === lessonId);
        const nextBadges = alreadyHasBadge
          ? modeProg.badges
          : [
              ...modeProg.badges,
              {
                lessonId,
                name: badge.name,
                icon: badge.icon || 'shield',
                colour: badge.colour || 'sky',
                earnedAt: new Date().toISOString(),
              },
            ];

        const nextInProgress = { ...modeProg.inProgress };
        delete nextInProgress[lessonId];

        return {
          ...prev,
          progress: {
            ...prev.progress,
            [mode]: {
              ...modeProg,
              lastLessonId: lessonId,
              completedLessons: {
                ...modeProg.completedLessons,
                [lessonId]: {
                  completedAt: new Date().toISOString(),
                  bestScore,
                  lastScore: score,
                  totalQuestions,
                  badge: badge.name,
                  reviewedAnswers,
                },
              },
              inProgress: nextInProgress,
              badges: nextBadges,
              streak: updateStreak(modeProg.streak),
            },
          },
        };
      });
    },
    [],
  );

  const resetProgress = useCallback((scope = 'current') => {
    setState((prev) => {
      if (scope === 'all') {
        return {
          ...prev,
          progress: {
            kids: createEmptyModeProgress(),
            adults: createEmptyModeProgress(),
          },
        };
      }
      const targetMode = prev.mode || 'kids';
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [targetMode]: createEmptyModeProgress(),
        },
      };
    });
  }, []);

  const currentMode = state.mode || 'adults';
  const modeProgress = state.progress[currentMode];

  return {
    state,
    currentMode,
    modeProgress,
    completeOnboarding,
    setMode,
    updatePreferences,
    replayOnboarding,
    saveLessonProgress,
    completeLesson,
    resetProgress,
  };
}
