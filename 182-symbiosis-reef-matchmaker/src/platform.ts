const memoryFallback = new Map<string, unknown>();

function readLocalFallback<T>(key: string, defaultValue: T): T {
  try {
    const raw = window.localStorage.getItem(`symbiosis_${key}`);
    if (raw !== null) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Sandboxed iframe — use in-memory fallback
  }
  return memoryFallback.has(key) ? (memoryFallback.get(key) as T) : defaultValue;
}

function writeLocalFallback(key: string, value: unknown): void {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(`symbiosis_${key}`, JSON.stringify(value));
  } catch {
    // Ignore SecurityError inside sandboxed iframes
  }
}

export interface LifetimeRecords {
  highScore: number;
  bestMutualisms: number;
}

const DEFAULT_RECORDS: LifetimeRecords = {
  highScore: 0,
  bestMutualisms: 0,
};

export async function loadLifetimeRecords(): Promise<LifetimeRecords> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const highScore = await Promise.race([
        storage.get<number>('high_score', 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      const bestMutualisms = await Promise.race([
        storage.get<number>('best_mutualisms', 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      return {
        highScore: Number.isFinite(highScore) ? Math.max(0, highScore) : 0,
        bestMutualisms: Number.isFinite(bestMutualisms) ? Math.max(0, bestMutualisms) : 0,
      };
    } catch {
      return { ...DEFAULT_RECORDS };
    }
  }
  return {
    highScore: Number(readLocalFallback('high_score', 0)) || 0,
    bestMutualisms: Number(readLocalFallback('best_mutualisms', 0)) || 0,
  };
}

export async function saveLifetimeRecords(records: LifetimeRecords): Promise<void> {
  const safeHigh = Number.isFinite(records.highScore) ? Math.max(0, Math.round(records.highScore)) : 0;
  const safeMut = Number.isFinite(records.bestMutualisms)
    ? Math.max(0, Math.round(records.bestMutualisms))
    : 0;
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set('high_score', safeHigh);
      await storage.set('best_mutualisms', safeMut);
    } catch {
      // Non-fatal
    }
    return;
  }
  writeLocalFallback('high_score', safeHigh);
  writeLocalFallback('best_mutualisms', safeMut);
}
