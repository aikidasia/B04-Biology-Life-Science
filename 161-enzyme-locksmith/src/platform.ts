export interface SaveData {
  highScore: number;
  unlockedLevel: number;
  muted: boolean;
}

const SAVE_KEY = 'enzyme_locksmith_save_v1';
const memoryFallback = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  unlockedLevel: 1,
  muted: false,
};

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryFallback.set(key, value);
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    let parsed: Partial<SaveData> | null = null;
    if (window.pillowfort?.storage?.get) {
      parsed = await Promise.race([
        window.pillowfort.storage.get<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      const raw = readLocal(SAVE_KEY);
      parsed = raw ? (JSON.parse(raw) as Partial<SaveData>) : null;
    }
    if (!parsed) return { ...DEFAULT_SAVE };
    return {
      highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number' ? Math.max(1, Math.min(5, parsed.unlockedLevel)) : 1,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveData(data: SaveData): void {
  if (window.pillowfort?.storage?.set) {
    void window.pillowfort.storage.set(SAVE_KEY, data).catch(() => {});
    return;
  }
  writeLocal(SAVE_KEY, JSON.stringify(data));
}
