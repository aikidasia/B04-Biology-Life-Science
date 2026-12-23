const memoryStore = new Map<string, string>();
const HIGH_SCORE_KEY = 'macromolecule_bistro_best_v1';

function readLocalFallback(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function writeLocalFallback(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe without localStorage access; memoryStore holds value.
  }
}

export async function loadBestScore(): Promise<number> {
  try {
    const pf = window.pillowfort?.storage;
    if (pf && typeof pf.getItem === 'function') {
      const result = await Promise.race([
        pf.getItem(HIGH_SCORE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      if (result) {
        const parsed = Number.parseInt(result, 10);
        if (Number.isFinite(parsed) && parsed >= 0) return parsed;
      }
    }
  } catch {
    // Fall through to local fallback
  }
  const raw = readLocalFallback(HIGH_SCORE_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export async function saveBestScore(score: number): Promise<void> {
  const clean = Math.max(0, Math.floor(score));
  const str = String(clean);
  writeLocalFallback(HIGH_SCORE_KEY, str);
  try {
    const pf = window.pillowfort?.storage;
    if (pf && typeof pf.setItem === 'function') {
      await pf.setItem(HIGH_SCORE_KEY, str);
    }
  } catch {
    // Ignore storage quota/network errors gracefully
  }
}
