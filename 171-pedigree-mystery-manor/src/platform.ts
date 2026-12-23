const memoryFallback = new Map<string, string>();

export async function loadSavedBestScore(): Promise<number> {
  try {
    if (window.pillowfort?.storage?.get) {
      const val = await Promise.race([
        window.pillowfort.storage.get('pedigree_best_score'),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (val) {
        const parsed = Number(val);
        if (Number.isFinite(parsed)) return parsed;
      }
    }
  } catch {
    // ignore platform storage errors
  }

  try {
    const raw = window.localStorage.getItem('pedigree_best_score');
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return parsed;
    }
  } catch {
    const mem = memoryFallback.get('pedigree_best_score');
    if (mem) return Number(mem) || 0;
  }
  return 0;
}

export async function saveBestScore(score: number): Promise<void> {
  const str = String(Math.max(0, Math.floor(score)));
  memoryFallback.set('pedigree_best_score', str);
  try {
    if (window.pillowfort?.storage?.set) {
      await window.pillowfort.storage.set('pedigree_best_score', str);
      return;
    }
  } catch {
    // fallback below
  }
  try {
    window.localStorage.setItem('pedigree_best_score', str);
  } catch {
    // ignore SecurityError inside sandboxed iframes
  }
}
