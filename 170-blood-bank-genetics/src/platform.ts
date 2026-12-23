const memoryFallback = new Map<string, number>();
const STORAGE_KEY = 'blood_bank_genetics_best_score';

export async function loadBestScore(): Promise<number> {
  try {
    if (window.pillowfort?.storage) {
      const val = await Promise.race([
        window.pillowfort.storage.get<number>(STORAGE_KEY, 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      const parsed = typeof val === 'number' ? val : Number(val ?? 0);
      return Number.isFinite(parsed) ? parsed : 0;
    }
  } catch {
    // Fallback below
  }

  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    const parsed = val ? parseInt(val, 10) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return memoryFallback.get(STORAGE_KEY) ?? 0;
  }
}

export async function saveBestScore(score: number): Promise<void> {
  const clean = Math.floor(score);
  memoryFallback.set(STORAGE_KEY, clean);

  try {
    if (window.pillowfort?.storage) {
      await window.pillowfort.storage.set<number>(STORAGE_KEY, clean);
      return;
    }
  } catch {
    // Fallback below
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, String(clean));
  } catch {
    // Ignore sandboxed storage restriction
  }
}
