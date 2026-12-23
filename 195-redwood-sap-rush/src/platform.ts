const memoryFallback = new Map<string, number>();
const HIGH_SCORE_KEY = 'redwood_sap_rush_highscore_v1';

export async function loadHighScore(): Promise<number> {
  try {
    if (window.pillowfort?.storage?.get) {
      const val = await Promise.race([
        window.pillowfort.storage.get<number>(HIGH_SCORE_KEY, 0),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        return Math.floor(val);
      }
    }
  } catch {
    // Ignore platform storage errors
  }

  try {
    const local = window.localStorage?.getItem(HIGH_SCORE_KEY);
    if (local) {
      const parsed = parseInt(local, 10);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
  } catch {
    // Ignore sandboxed iframe SecurityError
  }

  return memoryFallback.get(HIGH_SCORE_KEY) ?? 0;
}

export async function saveHighScore(score: number): Promise<void> {
  const cleanScore = Math.max(0, Math.floor(score));
  memoryFallback.set(HIGH_SCORE_KEY, cleanScore);

  try {
    if (window.pillowfort?.storage?.set) {
      await window.pillowfort.storage.set(HIGH_SCORE_KEY, cleanScore);
      return;
    }
  } catch {
    // Fallback below
  }

  try {
    window.localStorage?.setItem(HIGH_SCORE_KEY, String(cleanScore));
  } catch {
    // Sandboxed iframe; memoryFallback already updated
  }
}
