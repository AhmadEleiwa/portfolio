"use client";

import { useState } from "react";
import Link from "next/link";
import { ResumeDocument } from "@/components/resume/ResumeDocument";
import { downloadResumePdf } from "@/lib/resume/pdf";
import type { ResumeConfig } from "@/lib/validation/schemas";

interface ResumePrintClientProps {
  resume: ResumeConfig;
}

export function ResumePrintClient({ resume }: ResumePrintClientProps) {
  const [downloading, setDownloading] = useState(false);

  return (
    <div className="resume-print-root resume-print-wrapper min-h-screen bg-[#e9e7e0] px-4 py-8 sm:px-6">
      <div className="no-print mx-auto mb-5 flex max-w-[8.5in] flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-sm">
        <div>
          <p className="font-heading text-sm font-medium text-[var(--text)]">
            {resume.fullName} · Resume
          </p>
          <p className="font-mono text-[11px] text-[var(--muted)]">
            Target Role: {resume.targetRole || "Software Engineer"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/resume"
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
          >
            Customize in Admin
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
          >
            Portfolio
          </Link>
          <button
            type="button"
            disabled={downloading}
            onClick={async () => {
              setDownloading(true);
              try {
                await downloadResumePdf(resume);
              } finally {
                setDownloading(false);
              }
            }}
            className="rounded-xl bg-[var(--inverse-bg)] px-4 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)] hover:opacity-90 disabled:opacity-50"
          >
            {downloading ? "Generating..." : "Download PDF"}
          </button>
        </div>
      </div>

      <ResumeDocument resume={resume} />
    </div>
  );
}
