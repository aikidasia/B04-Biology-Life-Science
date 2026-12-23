import { SaveData } from './types';

const SAVE_KEY = 'cellular_sprint_save_v1';
const HIGH_SCORE_KEY = 'high_score';

const memoryStore = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  best5kTime: null,
  upgrades: {
    mitochondria: 0,
    vascular: 0,
    enzyme: 0,
  },
  atpCredits: 0,
  round: 1,
};

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const rawUpg = (obj.upgrades && typeof obj.upgrades === 'object'
    ? obj.upgrades
    : {}) as Record<string, unknown>;

  return {
    schemaVersion: 1,
    highScore: clampInt(obj.highScore, 0, 9999999, 0),
    best5kTime:
      typeof obj.best5kTime === 'number' && Number.isFinite(obj.best5kTime) && obj.best5kTime > 0
        ? obj.best5kTime
        : null,
    upgrades: {
      mitochondria: clampInt(rawUpg.mitochondria, 0, 4, 0),
      vascular: clampInt(rawUpg.vascular, 0, 4, 0),
      enzyme: clampInt(rawUpg.enzyme, 0, 4, 0),
    },
    atpCredits: clampInt(obj.atpCredits, 0, 999999, 0),
    round: clampInt(obj.round, 1, 3, 1),
  };
}

function localFallbackGet(key: string): unknown {
  try {
    const str = window.localStorage.getItem(key);
    return str ? JSON.parse(str) : null;
  } catch {
    const str = memoryStore.get(key);
    return str ? JSON.parse(str) : null;
  }
}

function localFallbackSet(key: string, value: unknown): void {
  const str = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, str);
  } catch {
    memoryStore.set(key, str);
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
      const high = await Promise.race([storage.get<number>(HIGH_SCORE_KEY, 0), timeout]);
      const hydrated = sanitizeSave(raw);
      if (typeof high === 'number' && Number.isFinite(high)) {
        hydrated.highScore = Math.max(hydrated.highScore, Math.floor(high));
      }
      return hydrated;
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  return sanitizeSave(localFallbackGet(SAVE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(SAVE_KEY, clean).catch(() => {});
    storage.set(HIGH_SCORE_KEY, clean.highScore).catch(() => {});
  } else {
    localFallbackSet(SAVE_KEY, clean);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => {
        const snap = sanitizeSave(getSnapshot());
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: snap.highScore,
        };
      },
      { intervalMs: 10000 }
    );
  }
  return () => {};
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)').matches ?? false;
  } catch {
    return false;
  }
}

export function vibrateShort(ms = 15): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore unsupported devices
  }
}
