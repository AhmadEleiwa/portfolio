import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { Redis } from "@upstash/redis";
import { createSeedStore } from "@/lib/content/seed";
import { storeDataSchema, type StoreData } from "@/lib/validation/schemas";
import type { RateLimitResult, StorageAdapter, UploadInput } from "./interface";

const STORE_KEY = "portfolio:store:v1";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
};

export interface RedisLike {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<unknown>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
  ttl(key: string): Promise<number>;
}

export interface BlobLike {
  put(
    pathname: string,
    body: Buffer | Uint8Array,
    options: { access: "public"; contentType: string; addRandomSuffix?: boolean }
  ): Promise<{ url: string }>;
  del(url: string): Promise<void>;
}

export interface UpstashAdapterDeps {
  redis?: RedisLike;
  blob?: BlobLike;
}

/**
 * Resolve Redis REST credentials.
 * Priority: UPSTASH_REDIS_REST_* → KV_REST_API_* (Vercel KV).
 * Uses only literal process.env.NAME accesses (no dynamic keys).
 */
function resolveRedisCredentials(): { url: string; token: string } {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (upstashUrl && upstashToken) {
    return { url: upstashUrl, token: upstashToken };
  }

  const kvUrl = process.env.KV_REST_API_URL?.trim();
  const kvToken = process.env.KV_REST_API_TOKEN?.trim();
  if (kvUrl && kvToken) {
    return { url: kvUrl, token: kvToken };
  }

  throw new Error(
    "Redis credentials are not configured. " +
      "Set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, " +
      "or KV_REST_API_URL + KV_REST_API_TOKEN."
  );
}

export function createUpstashStorageAdapter(
  deps: UpstashAdapterDeps = {}
): StorageAdapter {
  const redis: RedisLike =
    deps.redis ??
    new Redis(resolveRedisCredentials());

  const blob: BlobLike = deps.blob ?? {
    async put(pathname, body, options) {
      if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
        throw new Error("BLOB_READ_WRITE_TOKEN is not configured for image uploads.");
      }
      const result = await put(pathname, Buffer.from(body), options);
      return { url: result.url };
    },
    async del(url) {
      if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) return;
      await del(url);
    },
  };

  return {
    mode: "upstash",

    async readStore(): Promise<StoreData> {
      try {
        const raw = await redis.get<unknown>(STORE_KEY);
        if (!raw) {
          return createSeedStore();
        }
        const parsed =
          typeof raw === "string"
            ? storeDataSchema.safeParse(JSON.parse(raw))
            : storeDataSchema.safeParse(raw);
        if (parsed.success) {
          return parsed.data;
        }
        return createSeedStore();
      } catch {
        return createSeedStore();
      }
    },

    async writeStore(data: StoreData): Promise<void> {
      const validated = storeDataSchema.parse(data);
      await redis.set(STORE_KEY, validated);
    },

    async uploadFile(input: UploadInput): Promise<{ url: string }> {
      const ext = EXT_BY_MIME[input.contentType];
      if (!ext) {
        throw new Error(`Unsupported file type: ${input.contentType}`);
      }
      const pathname = `portfolio/${randomUUID()}${ext}`;
      const result = await blob.put(pathname, input.bytes, {
        access: "public",
        contentType: input.contentType,
        addRandomSuffix: false,
      });
      return { url: result.url };
    },

    async deleteFile(url: string): Promise<void> {
      if (!url.startsWith("https://")) return;
      await blob.del(url).catch(() => undefined);
    },

    async uploadImage(input: UploadInput): Promise<{ url: string }> {
      return this.uploadFile(input);
    },

    async deleteImage(url: string): Promise<void> {
      return this.deleteFile(url);
    },

    async checkRateLimit(
      key: string,
      limit: number,
      windowSeconds: number
    ): Promise<RateLimitResult> {
      const redisKey = `ratelimit:${key}`;
      const count = await redis.incr(redisKey);
      if (count === 1) {
        await redis.expire(redisKey, windowSeconds);
      }
      const ttl = await redis.ttl(redisKey);
      const resetSeconds = ttl > 0 ? ttl : windowSeconds;

      if (count > limit) {
        return {
          allowed: false,
          remaining: 0,
          resetSeconds,
        };
      }

      return {
        allowed: true,
        remaining: Math.max(0, limit - count),
        resetSeconds,
      };
    },
  };
}
