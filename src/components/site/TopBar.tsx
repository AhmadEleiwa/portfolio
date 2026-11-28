"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { SectionConfig } from "@/lib/validation/schemas";

interface TopBarProps {
  siteName: string;
  sections: SectionConfig[];
  hasPairedTheme: boolean;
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
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
    ? isDefaultDark
      ? "Dark"
      : "Light"
    : pairedThemeName || (isDefaultDark ? "Light" : "Dark");

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <a
            href="#hero"
            className="font-heading text-sm font-medium tracking-tight text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
          >
            {siteName}
          </a>

          <div className="flex items-center gap-5">
            {hasPairedTheme ? (
              <button
                type="button"
                onClick={toggleVisitorTheme}
                aria-label={`Switch to ${nextThemeLabel} theme`}
                className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
              >
                {nextThemeLabel}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="site-menu-overlay"
              className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--text)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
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
          className="fixed inset-0 z-30 flex flex-col justify-center bg-[var(--bg)] px-6 pt-14"
        >
          <nav className="mx-auto w-full max-w-xl" aria-label="Sections">
            <p className="mb-6 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
              Sections
            </p>
            <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {sections.map((section, idx) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between py-4 font-heading text-2xl font-medium text-[var(--text)] hover:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
                  >
                    <span>{section.label}</span>
                    <span className="font-mono text-xs text-[var(--muted)]">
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
