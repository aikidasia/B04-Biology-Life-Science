import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SaveRecord } from './types';

const STORAGE_KEY = 'cellular_inspector_record_v1';

const DEFAULT_RECORD: SaveRecord = {
  highScore: 0,
  bestTimeSec: 0,
  wins: 0,
};

let cachedRecord: SaveRecord = { ...DEFAULT_RECORD };

export function getCachedRecord(): SaveRecord {
  return cachedRecord;
}

export async function hydrateRecord(): Promise<SaveRecord> {
  try {
    const raw = await loadState<Partial<SaveRecord>>(STORAGE_KEY, DEFAULT_RECORD);
    cachedRecord = {
      highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestTimeSec: Number.isFinite(raw?.bestTimeSec) ? Math.max(0, Number(raw.bestTimeSec)) : 0,
      wins: Number.isFinite(raw?.wins) ? Math.max(0, Number(raw.wins)) : 0,
    };
  } catch {
    cachedRecord = { ...DEFAULT_RECORD };
  }
  return cachedRecord;
}

export async function recordRunOutcome(score: number, won: boolean, elapsedSec: number): Promise<SaveRecord> {
  const next: SaveRecord = {
    highScore: Math.max(cachedRecord.highScore, Math.round(score)),
    bestTimeSec:
      won && elapsedSec > 0
        ? cachedRecord.bestTimeSec > 0
          ? Math.min(cachedRecord.bestTimeSec, Math.round(elapsedSec))
          : Math.round(elapsedSec)
        : cachedRecord.bestTimeSec,
    wins: cachedRecord.wins + (won ? 1 : 0),
  };
  cachedRecord = next;
  try {
    await saveState(STORAGE_KEY, next);
  } catch {
    // Ignore storage failures in sandboxed environments
  }
  return next;
}
