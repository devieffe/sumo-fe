export interface TtlCache<T> {
  get(key: string): T | undefined;
  set(key: string, value: T, ttlMs: number): void;
  clear(): void;
  size(): number;
}

interface Entry<T> {
  value: T;
  expiresAt: number;
}

export function createTtlCache<T>(maxEntries = 200): TtlCache<T> {
  const store = new Map<string, Entry<T>>();

  return {
    get(key: string): T | undefined {
      const entry = store.get(key);

      if (!entry) return undefined;

      if (entry.expiresAt <= Date.now()) {
        store.delete(key);
        return undefined;
      }

      // Refresh insertion order so the least recently used entry is evicted first.
      store.delete(key);
      store.set(key, entry);

      return entry.value;
    },

    set(key: string, value: T, ttlMs: number): void {
      store.delete(key);
      store.set(key, { value, expiresAt: Date.now() + ttlMs });

      while (store.size > maxEntries) {
        const oldest = store.keys().next().value;

        if (oldest === undefined) break;
        store.delete(oldest);
      }
    },

    clear(): void {
      store.clear();
    },

    size(): number {
      return store.size;
    },
  };
}
