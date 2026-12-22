import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createSeedStore } from "@/lib/content/seed";
import { storeDataSchema, type StoreData } from "@/lib/validation/schemas";
import type { RateLimitResult, StorageAdapter, UploadInput } from "./interface";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
};

interface RateBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, RateBucket>();

function assertWritableEnvironment() {
  if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
    // If a Redis REST pair is present the app should have used the Upstash
    // adapter, not this local one.  Give a clear hint for both pairs.
    const hasUpstash = Boolean(
      process.env.UPSTASH_REDIS_REST_URL?.trim() &&
        process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
    );
    const hasKv = Boolean(
      process.env.KV_REST_API_URL?.trim() &&
        process.env.KV_REST_API_TOKEN?.trim()
    );
    if (!hasUpstash && !hasKv) {
      throw new Error(
        "Local filesystem writes are disabled in production. " +
          "Configure UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN " +
          "(or KV_REST_API_URL + KV_REST_API_TOKEN), and BLOB_READ_WRITE_TOKEN."
      );
    }
  }
}

export interface LocalStorageOptions {
  storeFilePath?: string;
  uploadsDir?: string;
}

export function createLocalStorageAdapter(
  options: LocalStorageOptions = {}
): StorageAdapter {
  const storeFilePath =
    options.storeFilePath ??
    path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "store.json");
  const uploadsDir =
    options.uploadsDir ??
    path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "uploads");

  return {
    mode: "local",

    async readStore(): Promise<StoreData> {
      try {
        const raw = await fs.readFile(/*turbopackIgnore: true*/ storeFilePath, "utf-8");
        const parsed = storeDataSchema.safeParse(JSON.parse(raw));
        if (parsed.success) {
          return parsed.data;
        }
        return createSeedStore();
      } catch (err) {
        const seed = createSeedStore();
        const isNotFound =
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code?: string }).code === "ENOENT";
        if (
          isNotFound &&
          process.env.NODE_ENV === "development" &&
          process.env.VERCEL !== "1"
        ) {
          try {
            await fs.mkdir(path.dirname(/*turbopackIgnore: true*/ storeFilePath), {
              recursive: true,
            });
            await fs.writeFile(
              /*turbopackIgnore: true*/ storeFilePath,
              JSON.stringify(seed, null, 2),
              "utf-8"
            );
          } catch {
            // Ignore seed write errors and return in-memory seed
          }
        }
        return seed;
      }
    },

    async writeStore(data: StoreData): Promise<void> {
      assertWritableEnvironment();
      const validated = storeDataSchema.parse(data);
      await fs.mkdir(path.dirname(/*turbopackIgnore: true*/ storeFilePath), {
        recursive: true,
      });
      const tmpPath = `${storeFilePath}.${randomUUID()}.tmp`;
      await fs.writeFile(
        /*turbopackIgnore: true*/ tmpPath,
        JSON.stringify(validated, null, 2),
        "utf-8"
      );
      await fs.rename(/*turbopackIgnore: true*/ tmpPath, storeFilePath);
    },

    async uploadFile(input: UploadInput): Promise<{ url: string }> {
      assertWritableEnvironment();
      const ext = EXT_BY_MIME[input.contentType];
      if (!ext) {
        throw new Error(`Unsupported file type: ${input.contentType}`);
      }
      await fs.mkdir(/*turbopackIgnore: true*/ uploadsDir, { recursive: true });
      const fileName = `${randomUUID()}${ext}`;
      const targetPath = path.join(/*turbopackIgnore: true*/ uploadsDir, fileName);
      await fs.writeFile(/*turbopackIgnore: true*/ targetPath, input.bytes);
      return { url: `/uploads/${fileName}` };
    },

    async deleteFile(url: string): Promise<void> {
      assertWritableEnvironment();
      if (!url.startsWith("/uploads/")) return;
      const baseName = path.basename(url);
      if (!baseName || baseName === ".gitkeep") return;
      const targetPath = path.join(/*turbopackIgnore: true*/ uploadsDir, baseName);
      await fs.unlink(/*turbopackIgnore: true*/ targetPath).catch(() => undefined);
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
      const now = Date.now();
      const windowMs = windowSeconds * 1000;
      const existing = memoryBuckets.get(key);

      if (!existing || existing.resetAt <= now) {
        memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return {
          allowed: true,
          remaining: Math.max(0, limit - 1),
          resetSeconds: windowSeconds,
        };
      }

      if (existing.count >= limit) {
        return {
          allowed: false,
          remaining: 0,
          resetSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
        };
      }

      existing.count += 1;
      return {
        allowed: true,
        remaining: Math.max(0, limit - existing.count),
        resetSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      };
    },
  };
}
