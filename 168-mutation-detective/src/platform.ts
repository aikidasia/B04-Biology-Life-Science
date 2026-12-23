import { BadgeId, SaveData } from './types';

const STORAGE_KEY = 'mutation_detective_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestTimeTrialScore: 0,
  bestStreak: 0,
  casesCleared: 0,
  badges: [],
  muted: false,
};

const memoryFallback = new Map<string, string>();

function safeLocalGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // Sandboxed iframe — use in-memory fallback
  }
  const mem = memoryFallback.get(key);
  if (mem) {
    try {
      return JSON.parse(mem);
    } catch {
      return null;
    }
  }
  return null;
}

function safeLocalSet(key: string, value: unknown): void {
  const encoded = JSON.stringify(value);
  memoryFallback.set(key, encoded);
  try {
    window.localStorage.setItem(key, encoded);
  } catch {
    // Sandboxed iframe — keep in memory
  }
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, badges: [] };
  }
  const obj = raw as Record<string, unknown>;
  const validBadges: BadgeId[] = [
    'first_scan',
    'streak_5',
    'frame_hunter',
    'multi_master',
    'speed_seq',
    'chromophore_saver',
  ];
  const badges = Array.isArray(obj.badges)
    ? (obj.badges.filter(
        (b): b is BadgeId => typeof b === 'string' && validBadges.includes(b as BadgeId)
      ) as BadgeId[])
    : [];

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    bestTimeTrialScore: Number.isFinite(obj.bestTimeTrialScore)
      ? Math.max(0, Number(obj.bestTimeTrialScore))
      : 0,
    bestStreak: Number.isFinite(obj.bestStreak) ? Math.max(0, Number(obj.bestStreak)) : 0,
    casesCleared: Number.isFinite(obj.casesCleared) ? Math.max(0, Number(obj.casesCleared)) : 0,
    badges,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const result = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result) return sanitizeSave(result);
    } catch {
      // Fallback below
    }
  }
  return sanitizeSave(safeLocalGet(STORAGE_KEY));
}

export async function saveProgress(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set(STORAGE_KEY, clean);
      return;
    } catch {
      // Fallback below
    }
  }
  safeLocalSet(STORAGE_KEY, clean);
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: sanitizeSave(getSave()),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
