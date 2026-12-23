import { SaveData } from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedStage: 0,
  completedStages: [],
  totalBlooms: 0,
  ancientSprouts: 0,
  companions: [],
  crownUnlocked: false,
  muted: false,
};

const SAVE_KEY = 'meadow_botanist_save_v1';
const memFallback = new Map<string, string>();

function readFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memFallback.get(key);
    return raw ? JSON.parse(raw) : null;
  }
}

function writeFallback(key: string, value: unknown): void {
  const str = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, str);
  } catch {
    memFallback.set(key, str);
  }
}

export async function loadSaveData(): Promise<SaveData> {
  let raw: unknown = null;
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = readFallback(SAVE_KEY);
    }
  } catch {
    raw = readFallback(SAVE_KEY);
  }

  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedStages: [], companions: [] };
  }
  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    unlockedStage: Number.isFinite(obj.unlockedStage)
      ? Math.max(0, Math.min(4, Number(obj.unlockedStage)))
      : 0,
    completedStages: Array.isArray(obj.completedStages)
      ? obj.completedStages.filter((n) => Number.isFinite(n))
      : [],
    totalBlooms: Number.isFinite(obj.totalBlooms) ? Math.max(0, Number(obj.totalBlooms)) : 0,
    ancientSprouts: Number.isFinite(obj.ancientSprouts)
      ? Math.max(0, Math.min(2, Number(obj.ancientSprouts)))
      : 0,
    companions: Array.isArray(obj.companions)
      ? obj.companions.filter((c): c is 'fox' | 'rabbit' | 'deer' =>
          c === 'fox' || c === 'rabbit' || c === 'deer'
        )
      : [],
    crownUnlocked: Boolean(obj.crownUnlocked),
    muted: Boolean(obj.muted),
  };
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(SAVE_KEY, data).catch(() => {});
  } else {
    writeFallback(SAVE_KEY, data);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
  }
  return () => {};
}
