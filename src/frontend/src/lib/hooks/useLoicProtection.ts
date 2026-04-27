/**
 * useLoicProtection
 *
 * React hook that wraps LOIC protection utilities for use in components.
 * All functions are memoized with useCallback to avoid re-renders.
 *
 * LOIC protection is completely transparent to the farmer —
 * if a request is blocked, it silently returns null and logs to console.warn.
 */
import {
  adaptiveBackpressure,
  isLoicBlocked,
  withLoicProtection,
} from "@/lib/lowcProtection";
import { useCallback } from "react";

export function useLoicProtection() {
  const protectedFetch = useCallback(
    <T>(endpointKey: string, fn: () => Promise<T>): Promise<T | null> => {
      return withLoicProtection(endpointKey, fn);
    },
    [],
  );

  const checkLoicBlocked = useCallback((endpointKey: string): boolean => {
    return isLoicBlocked(endpointKey);
  }, []);

  const checkBackpressure = useCallback((endpointKey: string): boolean => {
    return adaptiveBackpressure(endpointKey);
  }, []);

  return {
    /** Wrap any async fetch with LOIC protection. Returns null if blocked. */
    withLoicProtection: protectedFetch,
    /** Returns true if the endpoint is at max concurrency */
    isLoicBlocked: checkLoicBlocked,
    /** Returns true if the endpoint is under pressure (≥3 concurrent) */
    adaptiveBackpressure: checkBackpressure,
  };
}
