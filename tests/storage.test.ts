import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSeedStore } from "@/lib/content/seed";
import { createLocalStorageAdapter } from "@/lib/storage/local";
import {
  createUpstashStorageAdapter,
  type BlobLike,
  type RedisLike,
} from "@/lib/storage/upstash";

describe("storage adapters", () => {
  let tempDir = "";

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "portfolio-storage-"));
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it("local adapter reads seed, writes store, uploads and deletes images, and rate-limits", async () => {
    const storeFile = path.join(tempDir, "store.json");
    const uploadsDir = path.join(tempDir, "uploads");
    const adapter = createLocalStorageAdapter({
      storeFilePath: storeFile,
      uploadsDir,
    });

    const initial = await adapter.readStore();
    expect(initial.content.site.name).toBe("Ahmad Ilawa");

    const updated = createSeedStore();
    updated.content.site.name = "Ahmad O. Ilawa";
    await adapter.writeStore(updated);

    const reloaded = await adapter.readStore();
    expect(reloaded.content.site.name).toBe("Ahmad O. Ilawa");

    const uploaded = await adapter.uploadImage({
      fileName: "avatar.png",
      contentType: "image/png",
      bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
    });
    expect(uploaded.url.startsWith("/uploads/")).toBe(true);

    const fileOnDisk = path.join(uploadsDir, path.basename(uploaded.url));
    const stat = await fs.stat(fileOnDisk);
    expect(stat.isFile()).toBe(true);

    await adapter.deleteImage(uploaded.url);
    await expect(fs.stat(fileOnDisk)).rejects.toThrow();

    for (let i = 0; i < 5; i += 1) {
      const rate = await adapter.checkRateLimit("test-ip-1", 5, 900);
      expect(rate.allowed).toBe(true);
    }
    const blocked = await adapter.checkRateLimit("test-ip-1", 5, 900);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("local adapter auto-seeds store.json on first run in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const storeFile = path.join(tempDir, "auto-seed-store.json");
    const adapter = createLocalStorageAdapter({
      storeFilePath: storeFile,
      uploadsDir: path.join(tempDir, "uploads"),
    });

    const seeded = await adapter.readStore();
    expect(seeded.content.site.name).toBe("Ahmad Ilawa");
    const raw = await fs.readFile(storeFile, "utf-8");
    expect(JSON.parse(raw).content.site.name).toBe("Ahmad Ilawa");
  });

  it("local adapter blocks writes when VERCEL=1", async () => {
    vi.stubEnv("VERCEL", "1");
    const adapter = createLocalStorageAdapter({
      storeFilePath: path.join(tempDir, "store.json"),
      uploadsDir: path.join(tempDir, "uploads"),
    });

    await expect(adapter.writeStore(createSeedStore())).rejects.toThrow(
      /disabled in production/i
    );
  });

  it("upstash adapter stores JSON in redis, uploads to blob, and enforces rate limit", async () => {
    const kv = new Map<string, unknown>();
    const counters = new Map<string, { value: number; ttl: number }>();
    const blobs = new Map<string, Uint8Array>();

    const mockRedis: RedisLike = {
      async get<T>(key: string) {
        return (kv.get(key) as T) ?? null;
      },
      async set(key: string, value: unknown) {
        kv.set(key, value);
        return "OK";
      },
      async incr(key: string) {
        const entry = counters.get(key) ?? { value: 0, ttl: 900 };
        entry.value += 1;
        counters.set(key, entry);
        return entry.value;
      },
      async expire(key: string, seconds: number) {
        const entry = counters.get(key);
        if (entry) entry.ttl = seconds;
        return 1;
      },
      async ttl(key: string) {
        return counters.get(key)?.ttl ?? -1;
      },
    };

    const mockBlob: BlobLike = {
      async put(pathname, body) {
        const url = `https://blob.example/${pathname}`;
        blobs.set(url, new Uint8Array(body));
        return { url };
      },
      async del(url) {
        blobs.delete(url);
      },
    };

    const adapter = createUpstashStorageAdapter({
      redis: mockRedis,
      blob: mockBlob,
    });

    const initial = await adapter.readStore();
    expect(initial.content.site.name).toBe("Ahmad Ilawa");

    const next = createSeedStore();
    next.activeThemeId = "ink";
    await adapter.writeStore(next);

    const reloaded = await adapter.readStore();
    expect(reloaded.activeThemeId).toBe("ink");

    const { url } = await adapter.uploadImage({
      fileName: "photo.webp",
      contentType: "image/webp",
      bytes: new Uint8Array([1, 2, 3, 4]),
    });
    expect(blobs.has(url)).toBe(true);
    await adapter.deleteImage(url);
    expect(blobs.has(url)).toBe(false);

    for (let i = 0; i < 5; i += 1) {
      const r = await adapter.checkRateLimit("ip-upstash", 5, 900);
      expect(r.allowed).toBe(true);
    }
    const blocked = await adapter.checkRateLimit("ip-upstash", 5, 900);
    expect(blocked.allowed).toBe(false);
  });
});
