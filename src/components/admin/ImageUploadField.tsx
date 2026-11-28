"use client";

import { useRef, useState, type ChangeEvent } from "react";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  rounded?: boolean;
  error?: string;
}

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export function ImageUploadField({
  id,
  label,
  value,
  onChange,
  rounded = false,
  error,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError("Use JPEG, PNG, WebP, or AVIF.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_BYTES) {
      setUploadError("File exceeds 4 MB limit.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!response.ok || !payload.url) {
        setUploadError(payload.error ?? "Upload failed.");
        return;
      }
      onChange(payload.url);
    } catch {
      setUploadError("Network error while uploading image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
      >
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--bg)] ${
            rounded ? "rounded-full" : "rounded-xl"
          }`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : (
            <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
              None
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 min-w-[200px]">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              className="hidden"
              id={`${id}-file`}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)] disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload image"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="rounded-xl border border-[var(--border)] px-3 py-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--text)]"
              >
                Remove
              </button>
            ) : null}
            <span className="font-mono text-[11px] text-[var(--muted)]">
              Max 4 MB · JPG/PNG/WebP/AVIF
            </span>
          </div>

          <input
            id={id}
            type="text"
            value={value}
            placeholder="/uploads/... or https://..."
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
          />
        </div>
      </div>

      {uploadError || error ? (
        <p className="text-xs text-[var(--accent-game)]">{uploadError || error}</p>
      ) : null}
    </div>
  );
}
