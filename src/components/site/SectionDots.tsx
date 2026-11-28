"use client";

import { useEffect, useState } from "react";
import type { SectionConfig } from "@/lib/validation/schemas";

interface SectionDotsProps {
  sections: SectionConfig[];
}

export function SectionDots({ sections }: SectionDotsProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "hero");

  useEffect(() => {
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: 0.01 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  if (sections.length <= 1) return null;

  return (
    <nav
      aria-label="Section progress"
      className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 sm:flex md:right-6"
    >
      {sections.map((section) => {
        const isActive = section.id === activeId;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-label={`Jump to ${section.label}`}
            aria-current={isActive ? "true" : undefined}
            title={section.label}
            className="group flex h-4 w-4 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
          >
            <span
              className={`block rounded-full transition-all duration-200 ${
                isActive
                  ? "h-2.5 w-2.5 bg-[var(--accent-ai)]"
                  : "h-1.5 w-1.5 bg-[var(--border)] group-hover:scale-125 group-hover:bg-[var(--muted)]"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}
