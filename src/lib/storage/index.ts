import type { StorageAdapter } from "./interface";
import { createLocalStorageAdapter } from "./local";
import { createUpstashStorageAdapter } from "./upstash";

export function hasUpstashEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

let cachedAdapter: StorageAdapter | null = null;

export function getStorageAdapter(): StorageAdapter {
  if (!cachedAdapter) {
    cachedAdapter = hasUpstashEnv()
      ? createUpstashStorageAdapter()
      : createLocalStorageAdapter();
  }
  return cachedAdapter;
}

export function resetStorageAdapterCache(): void {
  cachedAdapter = null;
}

export type { StorageAdapter, UploadInput, RateLimitResult } from "./interface";
