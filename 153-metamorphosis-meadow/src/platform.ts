import { PersistentSave } from './types';

const DEFAULT_SAVE: PersistentSave = {
  schemaVersion: 1,
  bestScore: 0,
  seasonsCompleted: 0,
  unlockedBadges: [],
  rareSightings: [],
};

const memoryStore = new Map<string, unknown>();

function safeLocalGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return (memoryStore.get(key) as T) ?? fallback;
  }
}

function safeLocalSet(key: string, value: unknown): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe fallback uses memoryStore silently
  }
}

export async function loadPersistentSave(): Promise<PersistentSave> {
  const storage = window.pillowfort?.storage;
  let raw: unknown = null;
  if (storage) {
    try {
      raw = await Promise.race([
        storage.get<unknown>('metamorphosis_meadow_v1', null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } catch {
      raw = null;
    }
  } else {
    raw = safeLocalGet<unknown>('metamorphosis_meadow_v1', null);
  }

  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      unlockedBadges: [],
      rareSightings: [],
    };
  }
  const obj = raw as Partial<PersistentSave>;
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(obj.bestScore) ? Number(obj.bestScore) : 0,
    seasonsCompleted: Number.isFinite(obj.seasonsCompleted) ? Number(obj.seasonsCompleted) : 0,
    unlockedBadges: Array.isArray(obj.unlockedBadges) ? obj.unlockedBadges.filter((x) => typeof x === 'string') : [],
    rareSightings: Array.isArray(obj.rareSightings) ? obj.rareSightings.filter((x) => typeof x === 'string') : [],
  };
}

export function savePersistentSave(data: PersistentSave): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set('metamorphosis_meadow_v1', data).catch(() => {});
  } else {
    safeLocalSet('metamorphosis_meadow_v1', data);
  }
}

export function registerAutoSave(getSnapshot: () => PersistentSave): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ metamorphosis_meadow_v1: getSnapshot() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function hideTouchGamepad(): void {
  try {
    window.pillowfort?.gamepad?.setControls({ visible: false });
  } catch {
    // Direct touch controls are used natively
  }
}
