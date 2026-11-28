import type { StorageAdapter } from "./interface";
import { createLocalStorageAdapter } from "./local";

export function hasUpstashEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

let cachedAdapter: StorageAdapter | null = null;

export function getStorageAdapter(): StorageAdapter {
  if (!cachedAdapter) {
    // Upstash adapter will be wired in Phase 6; local adapter handles dev and seed fallback.
    cachedAdapter = createLocalStorageAdapter();
  }
  return cachedAdapter;
}

export function resetStorageAdapterCache(): void {
  cachedAdapter = null;
}

export type { StorageAdapter, UploadInput, RateLimitResult } from "./interface";
