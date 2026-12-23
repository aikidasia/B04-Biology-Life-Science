import type { SaveData } from './types';

const STORAGE_KEY = 'heartbeat_express_save_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestStreak: 0,
  muted: false,
};

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe — keep in-memory fallback
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage) {
    try {
      const result = await Promise.race([
        pfStorage.get<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      if (result && typeof result === 'object') {
        return {
          highScore: typeof result.highScore === 'number' ? result.highScore : 0,
          bestStreak: typeof result.bestStreak === 'number' ? result.bestStreak : 0,
          muted: typeof result.muted === 'boolean' ? result.muted : false,
        };
      }
    } catch {
      // Fall through to default
    }
    return { ...DEFAULT_SAVE };
  }

  const raw = safeLocalGet(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return {
        highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
        bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
      };
    } catch {
      // Ignore malformed data
    }
  }
  return { ...DEFAULT_SAVE };
}

export function persistSaveData(data: SaveData): void {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage) {
    pfStorage.set(STORAGE_KEY, data).catch(() => {
      // Ignore transient host storage errors
    });
    return;
  }
  safeLocalSet(STORAGE_KEY, JSON.stringify(data));
}
