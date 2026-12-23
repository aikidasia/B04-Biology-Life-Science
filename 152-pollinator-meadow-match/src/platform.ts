import type { SavedProgress } from './types';

const STORAGE_KEY = 'pollinator_meadow_match_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  totalRibbons: 0,
  highestDay: 1,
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
    // Ignore SecurityError in sandboxed iframes
  }
}

export async function loadProgress(): Promise<SavedProgress> {
  try {
    let raw: string | null = null;
    if (window.pillowfort?.storage) {
      raw = await Promise.race([
        window.pillowfort.storage.get(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = safeLocalGet(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      totalRibbons: typeof parsed.totalRibbons === 'number' ? parsed.totalRibbons : 0,
      highestDay: typeof parsed.highestDay === 'number' ? parsed.highestDay : 1,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  const payload = JSON.stringify(progress);
  try {
    if (window.pillowfort?.storage) {
      await window.pillowfort.storage.set(STORAGE_KEY, payload);
    } else {
      safeLocalSet(STORAGE_KEY, payload);
    }
  } catch {
    safeLocalSet(STORAGE_KEY, payload);
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

export function hapticTap(ms = 12): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Not supported on iOS Safari
  }
}
