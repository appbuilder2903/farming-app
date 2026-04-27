import { useCallback, useEffect, useState } from "react";

const CACHE_PREFIX = "argi_cache_";

// Default TTLs in milliseconds
export const TTL = {
  weather: 30 * 60 * 1000, // 30 minutes
  mandi: 4 * 60 * 60 * 1000, // 4 hours
  news: 2 * 60 * 60 * 1000, // 2 hours
  default: 60 * 60 * 1000, // 1 hour
} as const;

interface CacheEntry<T> {
  data: T;
  storedAt: number;
  ttlMs: number;
}

export interface CacheResult<T> {
  data: T | null;
  isStale: boolean;
  lastUpdated: string; // human-readable Hindi string
}

/** Return human-readable Hindi time-ago string */
function hindiTimeAgo(storedAt: number): string {
  const diffMs = Date.now() - storedAt;
  const diffMins = Math.floor(diffMs / 60_000);

  if (diffMins < 1) return "अभी अपडेट हुआ";
  if (diffMins < 60) return `${diffMins} मिनट पहले`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} घंटे पहले`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} दिन पहले`;
}

// ---------------------------------------------------------------------------
// Pure functions — avoids the "static-only class" lint rule
// ---------------------------------------------------------------------------

export function cacheSet<T>(
  key: string,
  data: T,
  ttlMs: number = TTL.default,
): void {
  try {
    const entry: CacheEntry<T> = { data, storedAt: Date.now(), ttlMs };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Storage quota exceeded or unavailable — fail silently
  }
}

export function cacheGet<T>(key: string): CacheResult<T> {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return { data: null, isStale: true, lastUpdated: "कभी नहीं" };

    const entry = JSON.parse(raw) as CacheEntry<T>;
    const isStale = Date.now() - entry.storedAt > entry.ttlMs;
    return {
      data: entry.data,
      isStale,
      lastUpdated: hindiTimeAgo(entry.storedAt),
    };
  } catch {
    return { data: null, isStale: true, lastUpdated: "कभी नहीं" };
  }
}

export function cacheIsStale(key: string): boolean {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return true;
    const entry = JSON.parse(raw) as CacheEntry<unknown>;
    return Date.now() - entry.storedAt > entry.ttlMs;
  } catch {
    return true;
  }
}

export function cacheClearAll(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(CACHE_PREFIX)) keysToRemove.push(k);
    }
    for (const k of keysToRemove) localStorage.removeItem(k);
  } catch {
    // Ignore
  }
}

// ---------------------------------------------------------------------------
// Backward-compatible class wrapper (delegates to pure functions)
// ---------------------------------------------------------------------------

export class OfflineCache {
  private constructor() {
    /* not instantiable */
  }

  static set<T>(key: string, data: T, ttlMs?: number): void {
    cacheSet(key, data, ttlMs);
  }

  static get<T>(key: string): CacheResult<T> {
    return cacheGet<T>(key);
  }

  static isStale(key: string): boolean {
    return cacheIsStale(key);
  }

  static clearAll(): void {
    cacheClearAll();
  }
}

// ---------------------------------------------------------------------------
// React hook
// ---------------------------------------------------------------------------

/**
 * React hook wrapping the cache functions for reactive usage.
 * @param key Cache key (without prefix)
 * @param ttlMs Optional TTL override
 */
export function useOfflineCache<T>(
  key: string,
  ttlMs?: number,
): {
  data: T | null;
  isStale: boolean;
  lastUpdated: string;
  save: (value: T) => void;
  clear: () => void;
} {
  const [result, setResult] = useState<CacheResult<T>>(() => cacheGet<T>(key));

  // Re-read on mount in case localStorage changed externally
  useEffect(() => {
    setResult(cacheGet<T>(key));
  }, [key]);

  const save = useCallback(
    (value: T) => {
      cacheSet(key, value, ttlMs);
      setResult({ data: value, isStale: false, lastUpdated: "अभी अपडेट हुआ" });
    },
    [key, ttlMs],
  );

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(CACHE_PREFIX + key);
    } catch {
      // Ignore
    }
    setResult({ data: null, isStale: true, lastUpdated: "कभी नहीं" });
  }, [key]);

  return {
    data: result.data,
    isStale: result.isStale,
    lastUpdated: result.lastUpdated,
    save,
    clear,
  };
}
