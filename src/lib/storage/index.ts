import type { StorageAdapter } from "./interface";
import { createLocalStorageAdapter } from "./local";
import { createUpstashStorageAdapter } from "./upstash";

/**
 * Returns true when a Redis REST credential pair is available.
 * Priority: UPSTASH_REDIS_REST_* → KV_REST_API_* (Vercel KV).
 * KV_REST_API_READ_ONLY_TOKEN is intentionally excluded — the app writes.
 */
export function hasRedisEnv(): boolean {
  return Boolean(
    (process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()) ||
      (process.env.KV_REST_API_URL?.trim() &&
        process.env.KV_REST_API_TOKEN?.trim())
  );
}

/** @deprecated Use hasRedisEnv() */
export function hasUpstashEnv(): boolean {
  return hasRedisEnv();
}

let cachedAdapter: StorageAdapter | null = null;

export function getStorageAdapter(): StorageAdapter {
  if (!cachedAdapter) {
    cachedAdapter = hasRedisEnv()
      ? createUpstashStorageAdapter()
      : createLocalStorageAdapter();
  }
  return cachedAdapter;
}

export function resetStorageAdapterCache(): void {
  cachedAdapter = null;
}

export type { StorageAdapter, UploadInput, RateLimitResult } from "./interface";
