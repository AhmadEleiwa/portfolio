"use client";

import { checkThemeContrast } from "@/lib/theme/contrast";
import { tokensToCssVars } from "@/lib/theme/css";
import type { SiteConfig, ThemeDefinition } from "@/lib/validation/schemas";

interface ThemePreviewProps {
  theme: ThemeDefinition;
  site: SiteConfig;
}

export function ThemePreview({ theme, site }: ThemePreviewProps) {
  let contrastResults: ReturnType<typeof checkThemeContrast> = [];
  let hexValid = true;
  try {
    contrastResults = checkThemeContrast(theme.tokens);
  } catch {
    hexValid = false;
  }

  const previewVars = hexValid
    ? (tokensToCssVars(theme.tokens, theme.headingFont) as React.CSSProperties)
    : undefined;

  const failingChecks = contrastResults.filter((c) => !c.passesAA);

  return (
    <div className="space-y-6">
      <div
        style={previewVars}
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
          <span className="font-heading text-xs font-medium text-[var(--text)]">
            {site.name}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
            Live Preview
          </span>
        </div>

        <div className="space-y-6 p-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] font-heading text-sm font-medium text-[var(--muted)]">
              AI
            </div>
            <p className="font-heading text-2xl font-semibold tracking-tight text-[var(--text)]">
              {site.name}
            </p>
            <div className="mt-2.5 flex flex-wrap justify-center gap-2">
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-ai)]">
                AI Engineer
              </span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-game)]">
                Full-Stack Developer
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-heading text-base font-medium text-[var(--text)]">
                Plantie
              </p>
              <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--accent-ai)]">
                AI
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
              Multi-tool RAG agent with Mistral embeddings and crop diagnostics.
            </p>
            <p className="mt-3 font-mono text-[11px] text-[var(--muted)]">
              Python · FastAPI · RAG
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-1 gap-1.5">
              <span className="h-[2px] flex-1 bg-[var(--text)]" />
              <span className="h-[2px] flex-1 bg-[var(--border)]" />
              <span className="h-[2px] flex-1 bg-[var(--border)]" />
            </div>
            <span className="font-mono text-[11px] text-[var(--muted)]">01 / 03</span>
          </div>
        </div>

        <div className="flex items-center justify-between bg-[var(--inverse-bg)] px-5 py-3 text-[var(--inverse-text)]">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
            Find me
          </span>
          <span className="font-mono text-xs underline underline-offset-4">
            ahmad.o.ilawa@gmail.com
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading text-base font-medium text-[var(--text)]">
            WCAG AA Contrast Check
          </h3>
          <span
            className={`font-mono text-xs uppercase tracking-[0.1em] ${
              failingChecks.length === 0
                ? "text-[var(--accent-ai)]"
                : "text-[var(--accent-game)]"
            }`}
          >
            {!hexValid
              ? "Invalid hex"
              : failingChecks.length === 0
                ? "All pass"
                : `${failingChecks.length} warning${failingChecks.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {hexValid ? (
          <ul className="mt-4 divide-y divide-[var(--border)]">
            {contrastResults.map((check) => (
              <li
                key={check.id}
                className="flex items-center justify-between gap-3 py-2 text-xs"
              >
                <span className="text-[var(--muted)]">{check.label}</span>
                <span className="flex items-center gap-2 font-mono">
                  <span className="text-[var(--text)]">{check.ratio}:1</span>
                  <span
                    className={
                      check.passesAA
                        ? "text-[var(--accent-ai)]"
                        : "text-[var(--accent-game)]"
                    }
                  >
                    {check.passesAA ? "AA" : "Fail"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-[var(--accent-game)]">
            Enter valid 6-digit hex colors (#RRGGBB) to calculate contrast ratios.
          </p>
        )}
      </div>
    </div>
  );
}
