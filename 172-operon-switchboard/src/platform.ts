const memoryStore = new Map<string, string>();
const STORAGE_KEY = 'operon_switchboard_save_v1';

export interface SaveData {
  bestScore: number;
  bestEfficiency: number;
  shiftsCompleted: number;
}

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  bestEfficiency: 0,
  shiftsCompleted: 0,
};

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise.catch(() => fallback),
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    let parsed: Partial<SaveData> | null = null;
    if (window.pillowfort?.storage?.get) {
      const val = await withTimeout(
        window.pillowfort.storage.get<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE),
        400,
        DEFAULT_SAVE
      );
      parsed = val && typeof val === 'object' ? val : null;
    } else {
      let raw: string | null = null;
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        raw = memoryStore.get(STORAGE_KEY) ?? null;
      }
      if (raw) {
        parsed = JSON.parse(raw) as Partial<SaveData>;
      }
    }
    if (!parsed) return { ...DEFAULT_SAVE };
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestEfficiency: typeof parsed.bestEfficiency === 'number' ? parsed.bestEfficiency : 0,
      shiftsCompleted: typeof parsed.shiftsCompleted === 'number' ? parsed.shiftsCompleted : 0,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const serialized = JSON.stringify(data);
  memoryStore.set(STORAGE_KEY, serialized);
  try {
    if (window.pillowfort?.storage?.set) {
      await withTimeout(window.pillowfort.storage.set(STORAGE_KEY, data), 400, data);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Safe fallback in sandboxed iframe
  }
}

export function triggerHaptic(ms = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore on unsupported platforms
  }
}

export function isCoarsePointer(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}
