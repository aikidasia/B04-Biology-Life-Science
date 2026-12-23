import type { SaveRecord } from './types';

const STORAGE_KEY = 'immune_force_records_v1';

const DEFAULT_RECORD: SaveRecord = {
  schemaVersion: 1,
  highScore: 0,
  bestWave: 0,
  victories: 0,
  muted: false,
};

const memoryFallback = new Map<string, unknown>();

function sanitizeRecord(raw: unknown): SaveRecord {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_RECORD };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    bestWave: Number.isFinite(obj.bestWave) ? Math.max(0, Number(obj.bestWave)) : 0,
    victories: Number.isFinite(obj.victories) ? Math.max(0, Number(obj.victories)) : 0,
    muted: Boolean(obj.muted),
  };
}

export async function loadRecord(): Promise<SaveRecord> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      const raw = await Promise.race([
        pfStorage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeRecord(raw);
    }
    try {
      const text = window.localStorage.getItem(STORAGE_KEY);
      if (text) return sanitizeRecord(JSON.parse(text));
    } catch {
      // Sandboxed iframe localStorage fallback
    }
    return sanitizeRecord(memoryFallback.get(STORAGE_KEY));
  } catch {
    return { ...DEFAULT_RECORD };
  }
}

export async function saveRecord(record: SaveRecord): Promise<void> {
  const clean = sanitizeRecord(record);
  memoryFallback.set(STORAGE_KEY, clean);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      await pfStorage.set(STORAGE_KEY, clean);
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage restrictions
    }
  } catch {
    // Ignore errors
  }
}
