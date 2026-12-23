import { SaveRecord } from './types';

const STORAGE_KEY = 'glucose_thermostat_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_RECORD: SaveRecord = {
  bestScore: 0,
  bestTimeInRange: 0,
  muted: false,
};

function readLocalFallback(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function writeLocalFallback(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

export async function loadSaveRecord(): Promise<SaveRecord> {
  try {
    let raw: string | null = null;
    if (window.pillowfort?.storage?.get) {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 500));
      raw = await Promise.race([window.pillowfort.storage.get(STORAGE_KEY), timeout]);
    } else {
      raw = readLocalFallback(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_RECORD };
    const parsed = JSON.parse(raw) as Partial<SaveRecord>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestTimeInRange: typeof parsed.bestTimeInRange === 'number' ? parsed.bestTimeInRange : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_RECORD };
  }
}

export function persistSaveRecord(record: SaveRecord): void {
  const payload = JSON.stringify(record);
  if (window.pillowfort?.storage?.set) {
    window.pillowfort.storage.set(STORAGE_KEY, payload).catch(() => {});
  } else {
    writeLocalFallback(STORAGE_KEY, payload);
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}
