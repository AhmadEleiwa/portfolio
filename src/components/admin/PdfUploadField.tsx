"use client";

import { FileUploadField } from "./FileUploadField";

interface PdfUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  error?: string;
}

const ALLOWED_PDF_TYPES = new Set(["application/pdf"]);

export function PdfUploadField({
  id,
  label,
  value,
  onChange,
  error,
}: PdfUploadFieldProps) {
  return (
    <FileUploadField
      id={id}
      label={label}
      value={value}
      onChange={onChange}
      kind="pdf"
      accept="application/pdf,.pdf"
      allowedMimeTypes={ALLOWED_PDF_TYPES}
      invalidTypeMessage="Use a PDF document (.pdf)."
      buttonLabel="Upload PDF"
      hintText="Max 4 MB · PDF"
      placeholder="/uploads/..., /certs/..., or https://..."
      networkErrorMessage="Network error while uploading PDF."
      error={error}
      renderPreview={(url) =>
        url ? (
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-game)]">
            PDF
          </span>
        ) : (
          <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
            None
          </span>
        )
      }
      extraActions={
        value ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[var(--border)] px-3 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
          >
            Open PDF
          </a>
        ) : null
      }
    />
  );
}
