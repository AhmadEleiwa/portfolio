"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { SectionConfig } from "@/lib/validation/schemas";
import { OpenAssistantButton } from "./AssistantContext";

interface TopBarProps {
  siteName: string;
  sections: SectionConfig[];
  hasPairedTheme: boolean;
  activeThemeName: string;
  isDefaultDark: boolean;
  pairedThemeName?: string;
}

function subscribeThemeAttr(callback: () => void) {
  if (typeof MutationObserver === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-visitor-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.getAttribute("data-visitor-theme") === "paired";
}

export function TopBar({
  siteName,
  sections,
  hasPairedTheme,
  activeThemeName,
  isDefaultDark,
  pairedThemeName,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const usingPaired = useSyncExternalStore(
    subscribeThemeAttr,
    getThemeSnapshot,
    () => false
  );

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function toggleVisitorTheme() {
    const next = !usingPaired;
    if (next) {
      document.documentElement.setAttribute("data-visitor-theme", "paired");
      try {
        localStorage.setItem("visitor-theme-mode", "paired");
      } catch {
        // Ignore storage failures
      }
    } else {
      document.documentElement.removeAttribute("data-visitor-theme");
      try {
        localStorage.removeItem("visitor-theme-mode");
      } catch {
        // Ignore storage failures
      }
    }
  }

  const nextThemeLabel = usingPaired
    ? activeThemeName || (isDefaultDark ? "Dark" : "Light")
    : pairedThemeName || (isDefaultDark ? "Light" : "Dark");

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)] transition-colors duration-200">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
          <a
            href="#hero"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-heading text-sm font-medium tracking-tight text-[var(--text)] transition-colors duration-200 hover:text-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-ai)]"
              aria-hidden="true"
            />
            <span>{siteName}</span>
          </a>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <OpenAssistantButton
              label="Ask AI"
              className="tint-ai whitespace-nowrap rounded-full border border-[var(--accent-ai)]/35 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--accent-ai)] transition-colors duration-200 hover:border-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)] sm:px-3 sm:text-[11px] sm:tracking-[0.12em]"
            />

            {hasPairedTheme ? (
              <button
                type="button"
                onClick={toggleVisitorTheme}
                aria-label={`Switch to ${nextThemeLabel} theme`}
                className="whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)] transition-colors duration-200 hover:border-[var(--accent-ai)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)] sm:px-3 sm:text-[11px] sm:tracking-[0.12em]"
              >
                {nextThemeLabel}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="site-menu-overlay"
              className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--text)] underline-offset-4 transition-colors duration-200 hover:text-[var(--accent-ai)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)] sm:text-xs sm:tracking-[0.12em]"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          id="site-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="overlay-enter fixed inset-0 z-30 flex flex-col justify-center bg-[var(--bg)] px-6 pt-14"
        >
          <nav className="mx-auto w-full max-w-xl" aria-label="Sections">
            <p className="mb-6 font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-ai)]">
              Sections
            </p>
            <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {sections.map((section, idx) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center justify-between py-4 font-heading text-2xl font-medium text-[var(--text)] transition-colors duration-200 hover:text-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
                  >
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      {section.label}
                    </span>
                    <span className="font-mono text-xs text-[var(--muted)] transition-colors duration-200 group-hover:text-[var(--accent-ai)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}
    </>
  );
}
