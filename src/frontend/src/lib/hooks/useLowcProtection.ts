/**
 * useLowcProtection
 *
 * Wraps any async action with:
 *   1. Deduplication — drops identical calls fired within `windowMs`
 *   2. Friendly error handling — surfaces LOWC errors as toast messages
 *
 * Returns null when the call was deduplicated (not an error; caller can ignore).
 *
 * Also re-exports useLoicProtection for convenience — consumers can import
 * both LOWC and LOIC utilities from this single file.
 */
import { deduplicateRequest, handleLowcError } from "@/lib/lowcProtection";
import { useCallback } from "react";
import { useLoicProtection } from "./useLoicProtection";

export { useLoicProtection } from "./useLoicProtection";

export function useLowcProtection() {
  const withProtection = useCallback(
    async <T>(
      key: string,
      fn: () => Promise<T>,
      windowMs = 1000,
    ): Promise<T | null> => {
      if (!deduplicateRequest(key, windowMs)) {
        // Silently drop — duplicate tap or voice repeat
        return null;
      }
      try {
        return await fn();
      } catch (err) {
        handleLowcError(err);
        return null;
      }
    },
    [],
  );

  return { withProtection };
}

/**
 * useProtection — combined hook returning both LOWC + LOIC utilities.
 * Convenience import for components that need both layers.
 */
export function useProtection() {
  const { withProtection } = useLowcProtection();
  const loic = useLoicProtection();

  return {
    // LOWC
    withProtection,
    // LOIC
    withLoicProtection: loic.withLoicProtection,
    isLoicBlocked: loic.isLoicBlocked,
    adaptiveBackpressure: loic.adaptiveBackpressure,
  };
}
