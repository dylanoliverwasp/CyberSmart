// Anonymous Cross-Device Sync helpers for CyberSmart.
// Uses pure Web Crypto (SHA-256) + Supabase REST RPC endpoints — zero extra npm packages.
// The raw sync code never leaves the browser; only its SHA-256 hash is sent to the server.

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excludes 0/O and 1/I to avoid typos
const CODE_LENGTH = 16; // 32^16 (~80 bits of entropy)

const SUPABASE_URL = (import.meta.env?.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (import.meta.env?.VITE_SUPABASE_ANON_KEY || '').trim();

export function isCloudSyncConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && /^https?:\/\//i.test(SUPABASE_URL));
}

export function generateSyncCode() {
  const bytes = new Uint8Array(CODE_LENGTH);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < CODE_LENGTH; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let raw = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return formatSyncCode(raw);
}

export function normaliseSyncCode(input) {
  return String(input || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export function formatSyncCode(input) {
  const clean = normaliseSyncCode(input).slice(0, CODE_LENGTH);
  const parts = [];
  for (let i = 0; i < clean.length; i += 4) {
    parts.push(clean.slice(i, i + 4));
  }
  return parts.join('-');
}

export function isValidSyncCode(input) {
  const clean = normaliseSyncCode(input);
  return clean.length === CODE_LENGTH;
}

export async function hashSyncCode(input) {
  const clean = normaliseSyncCode(input);
  if (!clean) throw new Error('Sync code is empty');

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`cybersmart-sync-v1:${clean}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  throw new Error('Secure hashing (HTTPS or localhost) is required for cloud sync.');
}

async function callRpc(fnName, body) {
  if (!isCloudSyncConfigured()) {
    throw new Error('Cloud sync is not configured yet.');
  }

  const headers = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
  };
  // Legacy anon JWT keys may also be sent as a Bearer token; modern sb_publishable_ keys are opaque and use apikey only.
  if (!SUPABASE_ANON_KEY.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson.message || errJson.hint || '';
    } catch {
      detail = '';
    }
    throw new Error(detail || `Sync request failed (${response.status})`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export async function pushCloudState(syncCode, payload) {
  const hash = await hashSyncCode(syncCode);
  const updatedAt = await callRpc('cs_push_sync', {
    p_hash: hash,
    p_state: payload,
  });
  return { updatedAt: updatedAt || new Date().toISOString() };
}

export async function pullCloudState(syncCode) {
  const hash = await hashSyncCode(syncCode);
  const rows = await callRpc('cs_pull_sync', { p_hash: hash });
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }
  return {
    state: rows[0].state,
    updatedAt: rows[0].updated_at,
  };
}

export async function deleteCloudState(syncCode) {
  const hash = await hashSyncCode(syncCode);
  return callRpc('cs_delete_sync', { p_hash: hash });
}

// ---------- Safe progress merging (never lose completed lessons or badges) ----------

function mergeModeProgress(localProg, remoteProg) {
  const a = localProg || {};
  const b = remoteProg || {};

  // Merge completedLessons — union of lessonIds, keep bestScore and newer completion
  const completedLessons = { ...(a.completedLessons || {}) };
  Object.entries(b.completedLessons || {}).forEach(([lessonId, remoteEntry]) => {
    const localEntry = completedLessons[lessonId];
    if (!localEntry) {
      completedLessons[lessonId] = remoteEntry;
      return;
    }
    const bestScore = Math.max(localEntry.bestScore || 0, remoteEntry.bestScore || 0);
    const localTime = Date.parse(localEntry.completedAt || '') || 0;
    const remoteTime = Date.parse(remoteEntry.completedAt || '') || 0;
    const base = remoteTime >= localTime ? remoteEntry : localEntry;
    completedLessons[lessonId] = {
      ...base,
      bestScore,
    };
  });

  // Merge inProgress — skip any lesson already completed on either device
  const inProgress = {};
  const allInProgKeys = new Set([
    ...Object.keys(a.inProgress || {}),
    ...Object.keys(b.inProgress || {}),
  ]);
  allInProgKeys.forEach((lessonId) => {
    if (completedLessons[lessonId]) return;
    const localItem = a.inProgress?.[lessonId];
    const remoteItem = b.inProgress?.[lessonId];
    if (localItem && !remoteItem) inProgress[lessonId] = localItem;
    else if (!localItem && remoteItem) inProgress[lessonId] = remoteItem;
    else if (localItem && remoteItem) {
      const lt = Date.parse(localItem.updatedAt || '') || 0;
      const rt = Date.parse(remoteItem.updatedAt || '') || 0;
      inProgress[lessonId] = rt > lt ? remoteItem : localItem;
    }
  });

  // Merge badges — union by lessonId
  const badgeMap = new Map();
  [...(a.badges || []), ...(b.badges || [])].forEach((badge) => {
    if (!badge || !badge.lessonId) return;
    if (!badgeMap.has(badge.lessonId)) {
      badgeMap.set(badge.lessonId, badge);
    }
  });
  const badges = Array.from(badgeMap.values()).sort(
    (x, y) => (Date.parse(x.earnedAt || '') || 0) - (Date.parse(y.earnedAt || '') || 0),
  );

  // Merge streak — keep newer active date, or highest count if same date
  const la = a.streak || { count: 0, lastActiveDate: null };
  const rb = b.streak || { count: 0, lastActiveDate: null };
  let streak = la;
  if ((rb.lastActiveDate || '') > (la.lastActiveDate || '')) {
    streak = { count: Math.max(rb.count || 0, la.count || 0), lastActiveDate: rb.lastActiveDate };
  } else if (rb.lastActiveDate && rb.lastActiveDate === la.lastActiveDate) {
    streak = { count: Math.max(rb.count || 0, la.count || 0), lastActiveDate: la.lastActiveDate };
  } else if ((rb.count || 0) > (la.count || 0) && !la.lastActiveDate) {
    streak = rb;
  }

  return {
    completedLessons,
    inProgress,
    badges,
    streak,
    lastLessonId: b.lastLessonId || a.lastLessonId || null,
  };
}

export function extractSyncPayload(appState) {
  return {
    version: 1,
    onboardingComplete: Boolean(appState.onboardingComplete),
    mode: appState.mode === 'kids' || appState.mode === 'adults' ? appState.mode : 'adults',
    preferences: {
      soundEffects: Boolean(appState.preferences?.soundEffects),
      reducedMotion: Boolean(appState.preferences?.reducedMotion),
      largerText: Boolean(appState.preferences?.largerText),
      highContrast: Boolean(appState.preferences?.highContrast),
    },
    progress: {
      kids: appState.progress?.kids || {},
      adults: appState.progress?.adults || {},
    },
  };
}

export function mergeAppStates(localState, remotePayload, { preferRemotePrefs = false } = {}) {
  if (!remotePayload || typeof remotePayload !== 'object') return localState;

  return {
    ...localState,
    onboardingComplete: Boolean(localState.onboardingComplete || remotePayload.onboardingComplete),
    mode: preferRemotePrefs
      ? remotePayload.mode || localState.mode
      : localState.mode || remotePayload.mode,
    preferences: preferRemotePrefs
      ? {
          ...localState.preferences,
          ...(remotePayload.preferences || {}),
        }
      : {
          ...(remotePayload.preferences || {}),
          ...localState.preferences,
        },
    progress: {
      kids: mergeModeProgress(localState.progress?.kids, remotePayload.progress?.kids),
      adults: mergeModeProgress(localState.progress?.adults, remotePayload.progress?.adults),
    },
  };
}
