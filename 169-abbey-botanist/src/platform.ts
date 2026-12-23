import type { PersistedSave } from './types';

const memoryStore = new Map<string, unknown>();

export const DEFAULT_SAVE: PersistedSave = {
  schemaVersion: 1,
  coins: 40,
  badges: 0,
  generation: 1,
  completedOrderCount: 0,
  upgrades: {
    extraPlotsLevel: 0,
    autoWaterer: false,
    goldenBrush: false,
  },
  discoveredGenotypes: ['Aa (Purple Pea Carrier)', 'tt (Dwarf Pea Tester)'],
  pedigree: [],
  bestBadges: 0,
};

function getLocalStorageSafe(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export async function loadSaveData(): Promise<PersistedSave> {
  const storage = window.pillowfort?.storage;
  let raw: unknown = null;

  if (storage?.get) {
    try {
      raw = await Promise.race([
        storage.get('abbey_botanist_save_v1', null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
    } catch {
      raw = null;
    }
  } else {
    const ls = getLocalStorageSafe();
    if (ls) {
      try {
        const text = ls.getItem('abbey_botanist_save_v1');
        if (text) raw = JSON.parse(text);
      } catch {
        raw = memoryStore.get('abbey_botanist_save_v1') ?? null;
      }
    } else {
      raw = memoryStore.get('abbey_botanist_save_v1') ?? null;
    }
  }

  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }

  const r = raw as Partial<PersistedSave>;
  const u = (r.upgrades && typeof r.upgrades === 'object' ? r.upgrades : {}) as Partial<PersistedSave['upgrades']>;

  return {
    schemaVersion: 1,
    coins: Number.isFinite(r.coins) ? Math.max(0, Number(r.coins)) : DEFAULT_SAVE.coins,
    badges: Number.isFinite(r.badges) ? Math.max(0, Number(r.badges)) : DEFAULT_SAVE.badges,
    generation: Number.isFinite(r.generation) ? Math.max(1, Number(r.generation)) : DEFAULT_SAVE.generation,
    completedOrderCount: Number.isFinite(r.completedOrderCount)
      ? Math.max(0, Number(r.completedOrderCount))
      : 0,
    upgrades: {
      extraPlotsLevel: Number.isFinite(u.extraPlotsLevel) ? Math.min(2, Math.max(0, Number(u.extraPlotsLevel))) : 0,
      autoWaterer: Boolean(u.autoWaterer),
      goldenBrush: Boolean(u.goldenBrush),
    },
    discoveredGenotypes: Array.isArray(r.discoveredGenotypes)
      ? r.discoveredGenotypes.filter((x): x is string => typeof x === 'string')
      : [...DEFAULT_SAVE.discoveredGenotypes],
    pedigree: Array.isArray(r.pedigree) ? r.pedigree.slice(0, 30) : [],
    bestBadges: Number.isFinite(r.bestBadges) ? Math.max(0, Number(r.bestBadges)) : 0,
  };
}

export async function saveGameData(data: PersistedSave): Promise<void> {
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set('abbey_botanist_save_v1', data);
      await storage.set('best_badges', Math.max(data.bestBadges, data.badges));
      return;
    } catch {
      // fall through to memory
    }
  }
  const ls = getLocalStorageSafe();
  if (ls) {
    try {
      ls.setItem('abbey_botanist_save_v1', JSON.stringify(data));
      return;
    } catch {
      // fall through
    }
  }
  memoryStore.set('abbey_botanist_save_v1', structuredClone(data));
}

export function registerAutoSave(getSnapshot: () => PersistedSave): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          abbey_botanist_save_v1: snap,
          best_badges: Math.max(snap.bestBadges, snap.badges),
        };
      },
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
