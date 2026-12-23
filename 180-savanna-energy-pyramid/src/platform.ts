const memoryStore = new Map<string, SaveData>();
const SAVE_KEY = 'savanna_energy_pyramid_v1';

export interface SaveData {
  bestScore: number;
  highestSeason: number;
  muted: boolean;
}

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  highestSeason: 0,
  muted: false,
};

function sanitizeSave(parsed: Partial<SaveData> | null | undefined): SaveData {
  if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SAVE };
  return {
    bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
    highestSeason: typeof parsed.highestSeason === 'number' ? parsed.highestSeason : 0,
    muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    if (window.pillowfort?.storage?.get) {
      const res = await Promise.race([
        window.pillowfort.storage.get<SaveData>(SAVE_KEY, { ...DEFAULT_SAVE }),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      if (res) return sanitizeSave(res);
    }
  } catch {
    // ignore platform errors
  }

  if (!window.pillowfort?.storage) {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) return sanitizeSave(JSON.parse(raw) as Partial<SaveData>);
    } catch {
      // fall through to memory store
    }
  }
  return sanitizeSave(memoryStore.get(SAVE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const clean = sanitizeSave(data);
  memoryStore.set(SAVE_KEY, clean);

  if (window.pillowfort?.storage?.set) {
    void window.pillowfort.storage.set(SAVE_KEY, clean).catch(() => {
      // ignore platform write errors
    });
    return;
  }

  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // in-memory fallback already updated
  }
}
