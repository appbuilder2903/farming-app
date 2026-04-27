/**
 * LOWC + LOIC Protection — client-side safeguards for Argi Ai
 *
 * LOWC: nonce generation, deduplication, sliding-window rate limiting,
 *       friendly error handling.
 * LOIC: HTTP flood / Layer 7 DDoS protection via per-endpoint concurrency limits,
 *       adaptive backpressure, IP fingerprint rate limiting, global queue depth.
 *
 * No technical terms are ever shown to farmers.
 */

import { useAppStore } from "./store";

// ─── Nonce ────────────────────────────────────────────────────────────────────

/**
 * Generates a UUID v4 nonce. Uses crypto.randomUUID() when available,
 * falls back to a Math.random()-based implementation for older environments.
 */
export function generateNonce(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─── Timestamp ────────────────────────────────────────────────────────────────

/** Returns the current Unix timestamp in seconds. */
export function getNowTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

// ─── Deduplication ───────────────────────────────────────────────────────────

const _dedupMap = new Map<string, number>();

/**
 * Returns `true` if the request should proceed, `false` if duplicate.
 * @param key       - Unique key, e.g. `"chatbot-send"`, `"crop-analyze"`
 * @param windowMs  - Dedup window in milliseconds (default 1000 ms)
 */
export function deduplicateRequest(key: string, windowMs = 1000): boolean {
  const now = Date.now();
  for (const [k, ts] of _dedupMap) {
    if (now - ts > windowMs) _dedupMap.delete(k);
  }
  const last = _dedupMap.get(key);
  if (last !== undefined && now - last < windowMs) return false;
  _dedupMap.set(key, now);
  return true;
}

// ─── Rate Limiter ─────────────────────────────────────────────────────────────

const _rateLimitMap = new Map<string, number[]>();

/**
 * Sliding-window rate limiter.
 * @returns `true` if limit exceeded (block), `false` if allowed.
 */
export function isRateLimited(
  key: string,
  maxCalls: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (_rateLimitMap.get(key) ?? []).filter((t) => t > cutoff);
  if (timestamps.length >= maxCalls) {
    _rateLimitMap.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  _rateLimitMap.set(key, timestamps);
  return false;
}

// ─── Error Handler ────────────────────────────────────────────────────────────

export function handleLowcError(error: unknown): void {
  if (!error) return;
  const addToast = useAppStore.getState().addToast;
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error);

  if (message.includes("#DuplicateRequest")) return;

  if (message.includes("#RateLimitExceeded")) {
    addToast({
      type: "warning",
      title: "थोड़ा रुकें",
      message: "Please wait a moment before trying again.",
      duration: 4000,
    });
    return;
  }

  if (message.includes("#TimestampOutOfRange")) {
    addToast({
      type: "error",
      title: "कनेक्शन समस्या",
      message: "Connection issue, please try again.",
      duration: 5000,
    });
    return;
  }

  addToast({
    type: "error",
    title: "कुछ गलत हुआ",
    message: "Something went wrong. Please try again.",
    duration: 5000,
  });
}

// ─── LOIC: Per-Endpoint Concurrency Limits ───────────────────────────────────

/** Max simultaneous in-flight requests per endpoint key */
const MAX_CONCURRENT_PER_ENDPOINT = 5;

/** Threshold at which backpressure is applied */
const BACKPRESSURE_THRESHOLD = 3;

/** Tracks in-flight request count per endpoint key */
const requestQueue = new Map<string, number>();

/** Returns current in-flight count for an endpoint */
function getQueueDepth(endpointKey: string): number {
  return requestQueue.get(endpointKey) ?? 0;
}

/**
 * Acquire a slot for the given endpoint.
 * @returns `false` if at MAX_CONCURRENT_PER_ENDPOINT (caller should abort)
 */
export function acquireRequestSlot(endpointKey: string): boolean {
  const current = getQueueDepth(endpointKey);
  if (current >= MAX_CONCURRENT_PER_ENDPOINT) return false;
  requestQueue.set(endpointKey, current + 1);
  return true;
}

/** Release a slot. Always call in finally{}. */
export function releaseRequestSlot(endpointKey: string): void {
  const current = getQueueDepth(endpointKey);
  if (current <= 0) {
    requestQueue.delete(endpointKey);
  } else {
    requestQueue.set(endpointKey, current - 1);
  }
}

/**
 * Returns `true` if the endpoint is at its concurrency limit.
 * Prefer `acquireRequestSlot` for actual enforcement.
 */
export function isLoicBlocked(endpointKey: string): boolean {
  return getQueueDepth(endpointKey) >= MAX_CONCURRENT_PER_ENDPOINT;
}

/**
 * Returns `true` if the endpoint is under pressure (≥ BACKPRESSURE_THRESHOLD).
 * Callers can use this to delay non-critical requests.
 */
export function adaptiveBackpressure(endpointKey: string): boolean {
  return getQueueDepth(endpointKey) >= BACKPRESSURE_THRESHOLD;
}

/**
 * LOIC-protected wrapper. Acquires a slot, runs `fn`, releases in finally.
 * Returns `null` silently if the endpoint is at capacity — never throws to UI.
 */
export async function withLoicProtection<T>(
  endpointKey: string,
  fn: () => Promise<T>,
): Promise<T | null> {
  if (!acquireRequestSlot(endpointKey)) {
    console.warn(
      `[LOIC] Endpoint "${endpointKey}" at max concurrency (${MAX_CONCURRENT_PER_ENDPOINT}). Request dropped.`,
    );
    return null;
  }
  try {
    return await fn();
  } catch (err) {
    console.warn(`[LOIC] Request to "${endpointKey}" failed:`, err);
    return null;
  } finally {
    releaseRequestSlot(endpointKey);
  }
}

// ─── LOIC: IP Fingerprint Rate Limiter ───────────────────────────────────────

interface FingerprintWindow {
  count: number;
  windowStart: number;
}

const ipRateLimiter = new Map<string, FingerprintWindow>();

/**
 * Derives a stable client fingerprint from browser environment.
 * No external library needed — uses navigator + screen properties.
 */
export function getClientFingerprint(): string {
  if (typeof window === "undefined") return "server";
  const parts = [
    navigator.userAgent,
    String(screen.width),
    String(screen.colorDepth),
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  ];
  // Simple stable hash
  const raw = parts.join("|");
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (Math.imul(31, hash) + raw.charCodeAt(i)) | 0;
  }
  return `fp_${Math.abs(hash).toString(36)}`;
}

/**
 * Sliding-window IP-based rate limiter using client fingerprint as proxy for IP.
 * @returns `true` if rate limit exceeded (block), `false` if allowed.
 */
export function isIpRateLimited(
  maxRequests: number,
  windowMs: number,
): boolean {
  const fp = getClientFingerprint();
  const now = Date.now();
  const entry = ipRateLimiter.get(fp);

  if (!entry || now - entry.windowStart > windowMs) {
    ipRateLimiter.set(fp, { count: 1, windowStart: now });
    return false;
  }

  if (entry.count >= maxRequests) return true;

  entry.count += 1;
  return false;
}

// ─── LOIC: Global Queue Depth ─────────────────────────────────────────────────

const MAX_GLOBAL_QUEUE = 20;
let globalQueueDepth = 0;

/**
 * Acquire a global request slot.
 * @returns `false` if global queue is full (MAX_GLOBAL_QUEUE)
 */
export function acquireGlobalSlot(): boolean {
  if (globalQueueDepth >= MAX_GLOBAL_QUEUE) return false;
  globalQueueDepth += 1;
  return true;
}

/** Release a global slot. Always call in finally{}. */
export function releaseGlobalSlot(): void {
  globalQueueDepth = Math.max(0, globalQueueDepth - 1);
}

/** Returns current global pending request count */
export function getGlobalQueueDepth(): number {
  return globalQueueDepth;
}
