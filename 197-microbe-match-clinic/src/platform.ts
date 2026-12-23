const memStore = new Map<string, number>();
const BEST_SCORE_KEY = 'microbe_match_clinic_best_v1';

export async function loadBestScore(): Promise<number> {
  try {
    if (window.pillowfort?.storage?.get) {
      const raw = await Promise.race([
        window.pillowfort.storage.get<number>(BEST_SCORE_KEY, 0),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 400)),
      ]);
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
  } catch {
    // Fallback below
  }

  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  } catch {
    // Sandboxed iframe fallback
  }

  const mem = memStore.get(BEST_SCORE_KEY) ?? 0;
  return Number.isFinite(mem) && mem > 0 ? mem : 0;
}

export function saveBestScore(score: number): void {
  const val = Math.max(0, Math.floor(score));
  memStore.set(BEST_SCORE_KEY, val);
  try {
    if (window.pillowfort?.storage?.set) {
      void window.pillowfort.storage.set(BEST_SCORE_KEY, val);
      return;
    }
  } catch {
    // Ignore storage errors
  }

  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(val));
  } catch {
    // Ignore sandboxed localStorage errors
  }
}
