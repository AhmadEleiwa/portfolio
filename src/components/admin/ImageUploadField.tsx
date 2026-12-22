"use client";

import { FileUploadField } from "./FileUploadField";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  rounded?: boolean;
  error?: string;
}

const ALLOWED_IMAGE_TYPES = new Set([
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
  return (
    <FileUploadField
      id={id}
      label={label}
      value={value}
      onChange={onChange}
      kind="image"
      accept="image/jpeg,image/png,image/webp,image/avif"
      allowedMimeTypes={ALLOWED_IMAGE_TYPES}
      invalidTypeMessage="Use JPEG, PNG, WebP, or AVIF."
      buttonLabel="Upload image"
      hintText="Max 4 MB · JPG/PNG/WebP/AVIF"
      placeholder="/uploads/... or https://..."
      networkErrorMessage="Network error while uploading image."
      previewRounded={rounded}
      error={error}
      renderPreview={(url) =>
        url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={label} className="h-full w-full object-cover" />
        ) : (
          <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
            None
          </span>
        )
      }
    />
  );
}
