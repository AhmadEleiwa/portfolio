import type { StoreData } from "@/lib/validation/schemas";

export interface UploadInput {
  fileName: string;
  contentType: string;
  bytes: Uint8Array;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetSeconds: number;
}

export interface StorageAdapter {
  readonly mode: "local" | "upstash";
  readStore(): Promise<StoreData>;
  writeStore(data: StoreData): Promise<void>;
  uploadFile(input: UploadInput): Promise<{ url: string }>;
  deleteFile(url: string): Promise<void>;
  uploadImage(input: UploadInput): Promise<{ url: string }>;
  deleteImage(url: string): Promise<void>;
  checkRateLimit(
    key: string,
    limit: number,
    windowSeconds: number
  ): Promise<RateLimitResult>;
}
