// Thin portable wrapper around window.pillowfort.* with safe local fallbacks

const memoryStore = new Map<string, string>();

export async function loadSavedString(key: string): Promise<string | null> {
  try {
    if (window.pillowfort?.storage?.get) {
      const result = await Promise.race([
        window.pillowfort.storage.get(key),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result !== null && result !== undefined) return result;
    }
  } catch {
    // Fall through to safe local fallback
  }

  try {
    const val = window.localStorage?.getItem(key);
    if (val !== null) return val;
  } catch {
    // Sandboxed iframe SecurityError — use in-memory Map
  }

  return memoryStore.get(key) ?? null;
}

export async function saveString(key: string, value: string): Promise<void> {
  memoryStore.set(key, value);

  try {
    if (window.pillowfort?.storage?.set) {
      await Promise.race([
        window.pillowfort.storage.set(key, value),
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]);
      return;
    }
  } catch {
    // Fall through
  }

  try {
    window.localStorage?.setItem(key, value);
  } catch {
    // Ignore in sandboxed iframe
  }
}

export function vibratePulse(ms = 15): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Unsupported
  }
}
