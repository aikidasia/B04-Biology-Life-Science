import type { SaveRecord } from './types';

const STORAGE_KEY = 'nephron_flow_quest_records_v1';

const DEFAULT_RECORD: SaveRecord = {
  schemaVersion: 1,
  highScore: 0,
  bestWave: 1,
  muted: false,
};

const memoryStore = new Map<string, unknown>();

function readLocalFallback(): SaveRecord | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SaveRecord;
  } catch {
    return (memoryStore.get(STORAGE_KEY) as SaveRecord | undefined) ?? null;
  }
}

function writeLocalFallback(record: SaveRecord): void {
  memoryStore.set(STORAGE_KEY, record);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Sandboxed iframe without localStorage access; memoryStore holds session state.
  }
}

function sanitizeRecord(raw: unknown): SaveRecord {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_RECORD };
  }
  const obj = raw as Partial<SaveRecord>;
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) && (obj.highScore as number) >= 0 ? Math.floor(obj.highScore as number) : 0,
    bestWave: Number.isFinite(obj.bestWave) && (obj.bestWave as number) >= 1 ? Math.floor(obj.bestWave as number) : 1,
    muted: Boolean(obj.muted),
  };
}

export const platformStorage = {
  async loadRecords(): Promise<SaveRecord> {
    const pf = window.pillowfort?.storage;
    if (pf) {
      try {
        const result = await Promise.race([
          pf.get<SaveRecord | null>(STORAGE_KEY, null),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
        ]);
        return sanitizeRecord(result);
      } catch {
        return { ...DEFAULT_RECORD };
      }
    }
    return sanitizeRecord(readLocalFallback());
  },

  saveRecords(record: SaveRecord): void {
    const clean = sanitizeRecord(record);
    const pf = window.pillowfort?.storage;
    if (pf) {
      pf.set(STORAGE_KEY, clean).catch(() => {
        // Ignore transient host storage errors.
      });
    } else {
      writeLocalFallback(clean);
    }
  },

  registerAutoSave(collector: () => SaveRecord): () => void {
    const pf = window.pillowfort?.storage;
    if (pf?.onAutoSave) {
      return pf.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeRecord(collector()) }),
        { intervalMs: 12000 }
      );
    }
    return () => {};
  },
};
