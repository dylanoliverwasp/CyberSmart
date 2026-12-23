import { useState, useEffect, useCallback, useRef } from 'react';
import {
  isCloudSyncConfigured,
  generateSyncCode,
  formatSyncCode,
  isValidSyncCode,
  pushCloudState,
  pullCloudState,
  deleteCloudState,
  extractSyncPayload,
  mergeAppStates,
} from '../utils/sync.js';

const STORAGE_KEY = 'cybersmart_mvp_state_v1';
const SYNC_META_KEY = 'cybersmart_sync_meta_v1';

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

function loadSyncMeta() {
  if (typeof window === 'undefined') return { code: null, lastSyncedAt: null };
  try {
    const raw = window.localStorage.getItem(SYNC_META_KEY);
    if (!raw) return { code: null, lastSyncedAt: null };
    const parsed = JSON.parse(raw);
    return {
      code: parsed.code && isValidSyncCode(parsed.code) ? formatSyncCode(parsed.code) : null,
      lastSyncedAt: parsed.lastSyncedAt || null,
    };
  } catch {
    return { code: null, lastSyncedAt: null };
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
  const [syncMeta, setSyncMeta] = useState(() => loadSyncMeta());
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'error'
  const [syncError, setSyncError] = useState(null);

  const cloudConfigured = isCloudSyncConfigured();
  const latestStateRef = useRef(state);
  const skipNextPushRef = useRef(false);
  const pushTimerRef = useRef(null);

  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  // Persist app state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota/privacy mode errors gracefully
    }
  }, [state]);

  // Persist sync metadata to localStorage
  useEffect(() => {
    try {
      if (syncMeta.code) {
        window.localStorage.setItem(SYNC_META_KEY, JSON.stringify(syncMeta));
      } else {
        window.localStorage.removeItem(SYNC_META_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [syncMeta]);

  // Apply accessibility classes to <html>
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('reduced-motion', Boolean(state.preferences.reducedMotion));
    html.classList.toggle('text-large', Boolean(state.preferences.largerText));
    html.classList.toggle('high-contrast', Boolean(state.preferences.highContrast));
  }, [state.preferences]);

  // Push helper (safe, debounced from effect)
  const performPush = useCallback(
    async (code, stateToPush) => {
      if (!cloudConfigured || !code) return;
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        const { updatedAt } = await pushCloudState(code, extractSyncPayload(stateToPush));
        setSyncMeta((prev) => ({
          ...prev,
          code,
          lastSyncedAt: updatedAt,
        }));
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
        setSyncError(err?.message || 'Could not reach sync service — progress is still saved locally.');
      }
    },
    [cloudConfigured],
  );

  // Pull & merge helper
  const performPullAndMerge = useCallback(
    async (code, { pushAfterMerge = true, preferRemotePrefs = false } = {}) => {
      if (!cloudConfigured || !code) return { found: false };
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        const remote = await pullCloudState(code);
        if (!remote) {
          setSyncStatus('idle');
          return { found: false };
        }

        const merged = mergeAppStates(latestStateRef.current, remote.state, {
          preferRemotePrefs,
        });
        skipNextPushRef.current = true;
        setState(merged);
        latestStateRef.current = merged;

        let finalUpdatedAt = remote.updatedAt;
        if (pushAfterMerge) {
          const pushed = await pushCloudState(code, extractSyncPayload(merged));
          finalUpdatedAt = pushed.updatedAt;
        }

        setSyncMeta({
          code,
          lastSyncedAt: finalUpdatedAt,
        });
        setSyncStatus('synced');
        return { found: true, updatedAt: finalUpdatedAt };
      } catch (err) {
        setSyncStatus('error');
        setSyncError(err?.message || 'Could not reach sync service — progress is still saved locally.');
        throw err;
      }
    },
    [cloudConfigured],
  );

  // Debounced auto-push whenever local state changes while sync is active
  useEffect(() => {
    if (!cloudConfigured || !syncMeta.code) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    if (pushTimerRef.current) {
      window.clearTimeout(pushTimerRef.current);
    }

    pushTimerRef.current = window.setTimeout(() => {
      performPush(syncMeta.code, latestStateRef.current);
    }, 1500);

    return () => {
      if (pushTimerRef.current) {
        window.clearTimeout(pushTimerRef.current);
      }
    };
  }, [state, cloudConfigured, syncMeta.code, performPush]);

  // Pull latest cloud changes on startup and when returning to the tab
  useEffect(() => {
    if (!cloudConfigured || !syncMeta.code) return;

    performPullAndMerge(syncMeta.code, { pushAfterMerge: false }).catch(() => {});

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        performPullAndMerge(syncMeta.code, { pushAfterMerge: false }).catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [cloudConfigured, syncMeta.code, performPullAndMerge]);

  // ---------- Public sync actions ----------

  const enableCloudSync = useCallback(async () => {
    const newCode = generateSyncCode();
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const { updatedAt } = await pushCloudState(newCode, extractSyncPayload(latestStateRef.current));
      setSyncMeta({ code: newCode, lastSyncedAt: updatedAt });
      setSyncStatus('synced');
      return newCode;
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err?.message || 'Could not create sync code.');
      throw err;
    }
  }, []);

  const linkCloudSync = useCallback(
    async (rawCode) => {
      const formatted = formatSyncCode(rawCode);
      if (!isValidSyncCode(formatted)) {
        const msg = 'Please enter a full 16-character sync code (e.g. ABCD-EFGH-JKLM-NPQR).';
        setSyncError(msg);
        throw new Error(msg);
      }
      const res = await performPullAndMerge(formatted, {
        pushAfterMerge: true,
        preferRemotePrefs: !latestStateRef.current.onboardingComplete,
      });
      if (!res.found) {
        const msg = 'No saved progress found for that sync code. Double-check for typos and try again.';
        setSyncStatus('error');
        setSyncError(msg);
        throw new Error(msg);
      }
      return formatted;
    },
    [performPullAndMerge],
  );

  const syncNow = useCallback(async () => {
    if (!syncMeta.code) return;
    await performPullAndMerge(syncMeta.code, { pushAfterMerge: true });
  }, [syncMeta.code, performPullAndMerge]);

  const unlinkCloudSync = useCallback(() => {
    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    setSyncMeta({ code: null, lastSyncedAt: null });
    setSyncStatus('idle');
    setSyncError(null);
  }, []);

  const deleteCloudSyncData = useCallback(async () => {
    if (!syncMeta.code) return;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      await deleteCloudState(syncMeta.code);
      unlinkCloudSync();
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err?.message || 'Could not delete cloud copy right now.');
      throw err;
    }
  }, [syncMeta.code, unlinkCloudSync]);

  // Zero-config local JSON backup fallback
  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        app: 'CyberSmart',
        exportedAt: new Date().toISOString(),
        ...extractSyncPayload(latestStateRef.current),
      },
      null,
      2,
    );
  }, []);

  const importBackupJson = useCallback((jsonText) => {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !parsed.progress) {
      throw new Error('That file does not look like a valid CyberSmart backup.');
    }
    const merged = mergeAppStates(latestStateRef.current, parsed, {
      preferRemotePrefs: !latestStateRef.current.onboardingComplete,
    });
    setState(merged);
  }, []);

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
    sync: {
      configured: cloudConfigured,
      code: syncMeta.code,
      lastSyncedAt: syncMeta.lastSyncedAt,
      status: syncStatus,
      error: syncError,
      enable: enableCloudSync,
      link: linkCloudSync,
      syncNow,
      unlink: unlinkCloudSync,
      deleteCloud: deleteCloudSyncData,
      exportBackupJson,
      importBackupJson,
    },
    completeOnboarding,
    setMode,
    updatePreferences,
    replayOnboarding,
    saveLessonProgress,
    completeLesson,
    resetProgress,
  };
}
