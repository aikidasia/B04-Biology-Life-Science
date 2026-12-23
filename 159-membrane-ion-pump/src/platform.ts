import type { SaveData } from './types';

const SAVE_KEY = 'membrane_ion_pump_records_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  bestRound: 1,
  totalCycles: 0,
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(key: string): unknown | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memoryFallback.get(key);
    return raw ? JSON.parse(raw) : null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    bestScore:
      typeof obj.bestScore === 'number' && Number.isFinite(obj.bestScore) && obj.bestScore >= 0
        ? Math.floor(obj.bestScore)
        : DEFAULT_SAVE.bestScore,
    bestRound:
      typeof obj.bestRound === 'number' && Number.isFinite(obj.bestRound) && obj.bestRound >= 1
        ? Math.floor(obj.bestRound)
        : DEFAULT_SAVE.bestRound,
    totalCycles:
      typeof obj.totalCycles === 'number' && Number.isFinite(obj.totalCycles) && obj.totalCycles >= 0
        ? Math.floor(obj.totalCycles)
        : DEFAULT_SAVE.totalCycles,
    muted: typeof obj.muted === 'boolean' ? obj.muted : DEFAULT_SAVE.muted,
  };
}

export async function loadRecords(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const result = await Promise.race([
        storage.get<SaveData>(SAVE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result) {
        return sanitizeSave(result);
      }
    } catch {
      // Fall through to default
    }
  }
  return sanitizeSave(readLocalFallback(SAVE_KEY));
}

export function saveRecords(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set(SAVE_KEY, clean).catch(() => {});
  } else {
    writeLocalFallback(SAVE_KEY, clean);
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getData()) }), {
      intervalMs: 10000,
    });
  }
  return () => {};
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  } catch {
    return false;
  }
}

export function vibratePulse(ms = 12): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore on unsupported devices
  }
}
