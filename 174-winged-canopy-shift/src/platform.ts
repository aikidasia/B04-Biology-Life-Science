import type { SaveData } from './types';

const STORAGE_KEY = 'winged_canopy_shift_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  completedCenturies: 0,
  unlockedMilestones: [],
  muted: false,
};

const memoryStore = new Map<string, unknown>();

function safeLocalGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, val: unknown): void {
  memoryStore.set(key, val);
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Sandboxed iframe fallback stays in memoryStore
  }
}

export async function loadSaveData(): Promise<SaveData> {
  let raw: unknown = null;
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = safeLocalGet(STORAGE_KEY);
    }
  } catch {
    raw = safeLocalGet(STORAGE_KEY);
  }

  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, unlockedMilestones: [] };
  }

  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(obj.bestScore) ? Number(obj.bestScore) : 0,
    completedCenturies: Number.isFinite(obj.completedCenturies)
      ? Number(obj.completedCenturies)
      : 0,
    unlockedMilestones: Array.isArray(obj.unlockedMilestones)
      ? obj.unlockedMilestones.filter((m): m is string => typeof m === 'string')
      : [],
    muted: Boolean(obj.muted),
  };
}

export function saveProgress(data: SaveData): void {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(STORAGE_KEY, data);
    } else {
      safeLocalSet(STORAGE_KEY, data);
    }
  } catch {
    safeLocalSet(STORAGE_KEY, data);
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: getData() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
