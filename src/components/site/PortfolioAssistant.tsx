"use client";

import { useEffect, useRef, useState } from "react";
import type { AssistantMode, PortfolioAnswer } from "@/lib/ai/portfolio-rag";

interface PortfolioAssistantProps {
  open: boolean;
  onClose: () => void;
  siteName: string;
}

const QA_PRESETS = [
  "What RAG & LLM systems has Ahmad built in production?",
  "Show examples of 0-to-1 full-stack product delivery",
  "How did Ahmad improve latency and performance?",
];

const FIT_PRESET =
  "Looking for an Applied AI Engineer with Python, FastAPI, RAG, vector databases, React, TypeScript, and AWS experience to ship LLM features end-to-end.";

export function PortfolioAssistant({ open, onClose, siteName }: PortfolioAssistantProps) {
  const [mode, setMode] = useState<AssistantMode>("qa");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PortfolioAnswer | null>(null);
  const [showTrace, setShowTrace] = useState(true);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => inputRef.current?.focus(), 20);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  async function runQuery(nextQuery: string, nextMode: AssistantMode = mode) {
    const trimmed = nextQuery.trim();
    if (trimmed.length < 2) {
      setError("Enter at least 2 characters.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, mode: nextMode }),
      });
      const data = (await response.json().catch(() => ({}))) as
        PortfolioAnswer | { error?: string };

      if (!response.ok || !("answer" in data)) {
        setError(
          "error" in data && data.error
            ? data.error
            : "Could not complete retrieval request."
        );
        return;
      }

      setResult(data);
    } catch {
      setError("Network error while querying portfolio index.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runQuery(query, mode);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ask AI about ${siteName}`}
      className="overlay-enter fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-[var(--accent-ai)]" />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full bg-[var(--accent-ai)]"
                aria-hidden="true"
              />
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent-ai)]">
                Grounded Portfolio RAG
              </p>
            </div>
            <h2 className="mt-1 font-heading text-xl font-medium tracking-tight text-[var(--text)]">
              Ask About {siteName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--inverse-bg)] px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
          >
            Close
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-6">
          <div
            role="tablist"
            aria-label="Assistant mode"
            className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "qa"}
              onClick={() => {
                setMode("qa");
                setError(null);
              }}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
                mode === "qa"
                  ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Ask Portfolio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "fit"}
              onClick={() => {
                setMode("fit");
                setError(null);
              }}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
                mode === "fit"
                  ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Job Fit Check
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <label
              htmlFor="portfolio-rag-input"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]"
            >
              {mode === "qa"
                ? "Ask a question grounded strictly in published projects & experience"
                : "Paste a job description or required stack to evaluate keyword alignment"}
            </label>
            <textarea
              ref={inputRef}
              id="portfolio-rag-input"
              rows={mode === "fit" ? 3 : 2}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === "qa"
                  ? "e.g. What RAG architecture did Ahmad build in Plantie?"
                  : "Paste job requirements (e.g. Python, RAG, FastAPI, React, TypeScript, Docker)..."
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent-ai)] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {mode === "qa" ? (
                  QA_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setQuery(preset);
                        void runQuery(preset, "qa");
                      }}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-left font-mono text-[11px] text-[var(--muted)] transition-colors hover:border-[var(--accent-ai)] hover:text-[var(--text)]"
                    >
                      {preset}
                    </button>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery(FIT_PRESET);
                      void runQuery(FIT_PRESET, "fit");
                    }}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--muted)] transition-colors hover:border-[var(--accent-ai)] hover:text-[var(--text)]"
                  >
                    Try sample Applied AI Engineer JD
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="shrink-0 rounded-xl bg-[var(--inverse-bg)] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)] hover:opacity-90 disabled:opacity-50"
              >
                {loading
                  ? "Retrieving..."
                  : mode === "qa"
                    ? "Retrieve Answer"
                    : "Analyze Fit"}
              </button>
            </div>
          </form>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-[var(--accent-game)]/40 bg-[var(--bg)] px-3.5 py-2.5 text-xs text-[var(--accent-game)]"
            >
              {error}
            </p>
          ) : null}

          {result ? (
            <div className="space-y-4 border-t border-[var(--border)] pt-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent-ai)]">
                  Grounded Answer
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)] sm:text-base">
                  {result.answer}
                </p>
              </div>

              {result.fitBreakdown ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent-ai)]">
                      Matched Evidence ({result.fitBreakdown.coveragePercent}%)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {result.fitBreakdown.matchedSkills.length > 0 ? (
                        result.fitBreakdown.matchedSkills.map((skill) => (
                          <span
                            key={skill}
                            className="tint-ai rounded-lg border border-[var(--accent-ai)]/30 px-2 py-0.5 font-mono text-[11px] text-[var(--accent-ai)]"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="font-mono text-xs text-[var(--muted)]">
                          None matched
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent-game)]">
                      Not Listed in Portfolio
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {result.fitBreakdown.unlistedKeywords.length > 0 ? (
                        result.fitBreakdown.unlistedKeywords.map((skill) => (
                          <span
                            key={skill}
                            className="tint-game rounded-lg border border-[var(--accent-game)]/30 px-2 py-0.5 font-mono text-[11px] text-[var(--accent-game)]"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="font-mono text-xs text-[var(--muted)]">
                          No gaps in detected terms
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}

              {result.citations.length > 0 ? (
                <div>
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    Retrieved Citations
                  </p>
                  <div className="space-y-2">
                    {result.citations.map((cite) => (
                      <a
                        key={cite.id}
                        href={`#${cite.sectionId}`}
                        onClick={onClose}
                        className="block rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 transition-colors hover:border-[var(--accent-ai)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-sm font-medium text-[var(--text)]">
                            {cite.title}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--accent-ai)]">
                            score {cite.score.toFixed(2)} · #{cite.sectionId}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                          {cite.snippet}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => setShowTrace((prev) => !prev)}
                  className="flex w-full items-center justify-between font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <span>Under the Hood · Retrieval Telemetry</span>
                  <span>{showTrace ? "Hide" : "Show"}</span>
                </button>
                {showTrace ? (
                  <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-2.5 font-mono text-[11px] text-[var(--muted)] sm:grid-cols-4">
                    <div>
                      <span className="block text-[10px] opacity-70">Latency</span>
                      <span className="text-[var(--text)]">
                        {result.trace.latencyMs} ms
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] opacity-70">Engine</span>
                      <span className="text-[var(--text)]">{result.trace.engine}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] opacity-70">Chunks</span>
                      <span className="text-[var(--text)]">
                        {result.trace.corpusChunks} indexed
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] opacity-70">Grounding</span>
                      <span className="text-[var(--accent-ai)]">Corpus-only</span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
