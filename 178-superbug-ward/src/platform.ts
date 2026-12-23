import type { SaveRecord } from './types';

const STORAGE_KEY = 'superbug_ward_records_v1';

const DEFAULT_SAVE: SaveRecord = {
  schemaVersion: 1,
  highScore: 0,
  bestShift: 1,
  totalCured: 0,
  muted: false,
};

const memoryFallback = new Map<string, unknown>();

function sanitizeSave(raw: unknown): SaveRecord {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    bestShift: Number.isFinite(obj.bestShift) ? Math.max(1, Number(obj.bestShift)) : 1,
    totalCured: Number.isFinite(obj.totalCured) ? Math.max(0, Number(obj.totalCured)) : 0,
    muted: Boolean(obj.muted),
  };
}

export async function loadRecords(): Promise<SaveRecord> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const result = await Promise.race([
        storage.get<unknown>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitizeSave(JSON.parse(raw));
    } catch {
      // Sandboxed iframe without localStorage access
    }
    return sanitizeSave(memoryFallback.get(STORAGE_KEY));
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function saveRecords(record: SaveRecord): Promise<void> {
  const clean = sanitizeSave(record);
  memoryFallback.set(STORAGE_KEY, clean);
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await storage.set(STORAGE_KEY, clean);
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore in sandboxed iframe
    }
  } catch {
    // Non-fatal storage error
  }
}

export function registerAutoSave(getRecord: () => SaveRecord): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: sanitizeSave(getRecord()),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
