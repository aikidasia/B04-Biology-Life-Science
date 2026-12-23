import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { DEFAULT_SAVE, DEFAULT_UPGRADES, TRACKS } from './config';
import { SaveData } from './types';

const SAVE_KEY = 'helix_sprint_save_v1';

let cachedSave: SaveData = structuredClone(DEFAULT_SAVE);

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const rawUpgrades =
    obj.upgrades && typeof obj.upgrades === 'object'
      ? (obj.upgrades as Record<string, unknown>)
      : {};

  const clampLvl = (v: unknown) =>
    Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(Number(v)))) : 0;

  const bestTimesMs: Record<number, number> = {};
  if (obj.bestTimesMs && typeof obj.bestTimesMs === 'object') {
    for (const [k, v] of Object.entries(obj.bestTimesMs as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && Number.isFinite(v) && Number(v) > 0) {
        bestTimesMs[id] = Number(v);
      }
    }
  }

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(Number(obj.highScore))) : 0,
    atpCredits: Number.isFinite(obj.atpCredits)
      ? Math.max(0, Math.floor(Number(obj.atpCredits)))
      : 0,
    unlockedTrack: Number.isFinite(obj.unlockedTrack)
      ? Math.max(1, Math.min(TRACKS.length, Math.floor(Number(obj.unlockedTrack))))
      : 1,
    bestTimesMs,
    upgrades: {
      speedBoost: clampLvl(rawUpgrades.speedBoost ?? DEFAULT_UPGRADES.speedBoost),
      backtrackResist: clampLvl(rawUpgrades.backtrackResist ?? DEFAULT_UPGRADES.backtrackResist),
      pulseCharge: clampLvl(rawUpgrades.pulseCharge ?? DEFAULT_UPGRADES.pulseCharge),
      ligaseWindow: clampLvl(rawUpgrades.ligaseWindow ?? DEFAULT_UPGRADES.ligaseWindow),
    },
  };
}

export async function hydrateSave(): Promise<SaveData> {
  try {
    const loaded = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
    cachedSave = sanitizeSave(loaded);
  } catch {
    cachedSave = structuredClone(DEFAULT_SAVE);
  }
  return cachedSave;
}

export function getSave(): SaveData {
  return cachedSave;
}

export async function persistSave(next?: SaveData): Promise<void> {
  if (next) {
    cachedSave = sanitizeSave(next);
  }
  try {
    await saveState(SAVE_KEY, cachedSave);
  } catch {
    // Non-fatal in restricted preview environments
  }
}
