import { SaveData } from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  sciencePoints: 120,
  unlockedStageIndex: 0,
  stageStars: {},
  upgrades: {
    ecoDrone: 0,
    nutrientBooster: 0,
    seedBank: 0,
  },
  muted: false,
};

const memStore = new Map<string, string>();

function fallbackGet(key: string): any {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // Sandboxed iframe — use in-memory fallback
  }
  const m = memStore.get(key);
  return m ? JSON.parse(m) : null;
}

function fallbackSet(key: string, value: any): void {
  const str = JSON.stringify(value);
  memStore.set(key, str);
  try {
    window.localStorage.setItem(key, str);
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  let raw: any = null;
  try {
    if (storage?.get) {
      raw = await Promise.race([
        storage.get('ewa_save_v1', null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = fallbackGet('ewa_save_v1');
    }
  } catch {
    raw = fallbackGet('ewa_save_v1');
  }

  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }

  const upg = raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : {};
  return {
    schemaVersion: 1,
    sciencePoints: Number.isFinite(raw.sciencePoints) ? Math.max(0, raw.sciencePoints) : DEFAULT_SAVE.sciencePoints,
    unlockedStageIndex: Number.isFinite(raw.unlockedStageIndex)
      ? Math.max(0, Math.min(5, Math.floor(raw.unlockedStageIndex)))
      : 0,
    stageStars: raw.stageStars && typeof raw.stageStars === 'object' ? { ...raw.stageStars } : {},
    upgrades: {
      ecoDrone: Number.isFinite(upg.ecoDrone) ? Math.max(0, Math.min(2, Math.floor(upg.ecoDrone))) : 0,
      nutrientBooster: Number.isFinite(upg.nutrientBooster) ? Math.max(0, Math.min(2, Math.floor(upg.nutrientBooster))) : 0,
      seedBank: Number.isFinite(upg.seedBank) ? Math.max(0, Math.min(2, Math.floor(upg.seedBank))) : 0,
    },
    muted: Boolean(raw.muted),
  };
}

export function saveProgress(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set('ewa_save_v1', data).catch(() => {});
  } else {
    fallbackSet('ewa_save_v1', data);
  }
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ ewa_save_v1: getSave() }), { intervalMs: 12000 });
  }
  return () => {};
}
