import type { BiomeId, SaveData } from './types';

const STORAGE_KEY = 'biome_evolution_lab_save_v1';
const memoryFallback = new Map<string, unknown>();

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  biomesCleared: [],
  muted: false,
};

function validBiomes(raw: unknown): BiomeId[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (b): b is BiomeId => b === 'desert' || b === 'tundra' || b === 'ocean'
  );
}

export async function loadSave(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const raw = await Promise.race([
        storage.get<Partial<SaveData> | null>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw && typeof raw === 'object') {
        return {
          ...DEFAULT_SAVE,
          highScore: Number.isFinite(raw.highScore)
            ? Math.max(0, Number(raw.highScore))
            : 0,
          biomesCleared: validBiomes(raw.biomesCleared),
          muted: Boolean(raw.muted),
        };
      }
      return { ...DEFAULT_SAVE, biomesCleared: [] };
    }

    try {
      const item = window.localStorage.getItem(STORAGE_KEY);
      if (item) {
        const parsed = JSON.parse(item) as Partial<SaveData>;
        return {
          ...DEFAULT_SAVE,
          highScore: Number.isFinite(parsed.highScore)
            ? Math.max(0, Number(parsed.highScore))
            : 0,
          biomesCleared: validBiomes(parsed.biomesCleared),
          muted: Boolean(parsed.muted),
        };
      }
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY) as Partial<SaveData> | undefined;
      if (mem) {
        return {
          ...DEFAULT_SAVE,
          highScore: Number.isFinite(mem.highScore) ? Number(mem.highScore) : 0,
          biomesCleared: validBiomes(mem.biomesCleared),
          muted: Boolean(mem.muted),
        };
      }
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SAVE, biomesCleared: [] };
}

export function persistSave(data: SaveData): void {
  const payload: SaveData = {
    schemaVersion: 1,
    highScore: Math.max(0, Math.round(data.highScore)),
    biomesCleared: [...new Set(data.biomesCleared)],
    muted: Boolean(data.muted),
  };

  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, payload).catch(() => {});
    return;
  }

  memoryFallback.set(STORAGE_KEY, payload);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // sandboxed iframe fallback
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: getSnapshot() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
