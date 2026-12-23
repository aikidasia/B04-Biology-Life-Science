import { SaveData } from './types';

const STORAGE_KEY = 'ribosome_codon_kitchen_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestShift: 1,
  totalProteins: 0,
};

const memoryStore = new Map<string, string>();

function readLocalFallback<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    const mem = memoryStore.get(key);
    if (mem) {
      try {
        return JSON.parse(mem) as T;
      } catch {
        return fallback;
      }
    }
  }
  return fallback;
}

function writeLocalFallback(key: string, value: unknown): void {
  const str = JSON.stringify(value);
  memoryStore.set(key, str);
  try {
    window.localStorage.setItem(key, str);
  } catch {
    // Sandboxed iframe — memoryStore retains state
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    let raw: Partial<SaveData> | null = null;
    if (storage) {
      raw = await Promise.race([
        storage.get<Partial<SaveData> | null>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = readLocalFallback<Partial<SaveData> | null>(STORAGE_KEY, null);
    }
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE };
    }
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestShift: Number.isFinite(raw.bestShift) ? Math.max(1, Number(raw.bestShift)) : 1,
      totalProteins: Number.isFinite(raw.totalProteins) ? Math.max(0, Number(raw.totalProteins)) : 0,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveData(data: SaveData): void {
  const payload: SaveData = {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    highScore: Math.max(0, Math.floor(data.highScore)),
    bestShift: Math.max(1, Math.floor(data.bestShift)),
    totalProteins: Math.max(0, Math.floor(data.totalProteins)),
  };
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, payload).catch(() => {});
  } else {
    writeLocalFallback(STORAGE_KEY, payload);
  }
}

export function registerAutoSave(getter: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: getter() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function vibrateLight(ms = 14): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Unsupported
  }
}
