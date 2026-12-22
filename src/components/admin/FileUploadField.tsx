"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";

export type UploadKind = "image" | "pdf";

export interface FileUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  kind: UploadKind;
  accept: string;
  allowedMimeTypes: ReadonlySet<string>;
  invalidTypeMessage: string;
  buttonLabel: string;
  hintText: string;
  placeholder: string;
  networkErrorMessage: string;
  previewRounded?: boolean;
  renderPreview: (value: string) => ReactNode;
  extraActions?: ReactNode;
  error?: string;
}

const MAX_BYTES = 4 * 1024 * 1024;

export function FileUploadField({
  id,
  label,
  value,
  onChange,
  kind,
  accept,
  allowedMimeTypes,
  invalidTypeMessage,
  buttonLabel,
  hintText,
  placeholder,
  networkErrorMessage,
  previewRounded = false,
  renderPreview,
  extraActions,
  error,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!allowedMimeTypes.has(file.type)) {
      setUploadError(invalidTypeMessage);
      event.target.value = "";
      return;
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      setUploadError("File exceeds 4 MB limit.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("kind", kind);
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
      setUploadError(networkErrorMessage);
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
            previewRounded ? "rounded-full" : "rounded-xl"
          }`}
        >
          {renderPreview(value)}
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={accept}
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
              {uploading ? "Uploading..." : buttonLabel}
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
            {extraActions}
            <span className="font-mono text-[11px] text-[var(--muted)]">{hintText}</span>
          </div>

          <input
            id={id}
            type="text"
            value={value}
            placeholder={placeholder}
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
