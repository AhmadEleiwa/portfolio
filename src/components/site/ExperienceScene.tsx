"use client";

import { CarouselControls } from "@/components/ui/CarouselControls";
import { useCarousel } from "@/components/ui/useCarousel";
import type { ExperienceItem } from "@/lib/validation/schemas";

interface ExperienceSceneProps {
  experience: ExperienceItem[];
  autoplaySeconds: number;
  label?: string;
}

export function ExperienceScene({
  experience,
  autoplaySeconds,
  label = "Experience",
}: ExperienceSceneProps) {
  const {
    containerRef,
    activeIndex,
    progress,
    prefersReducedMotion,
    next,
    prev,
    goTo,
    interactionProps,
  } = useCarousel({
    total: experience.length,
    autoplaySeconds,
  });

  if (experience.length === 0) return null;

  const item = experience[activeIndex] ?? experience[0];

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scene flex items-center justify-center px-6 py-24"
    >
      <div className="w-full max-w-3xl">
        <p
          id="experience-heading"
          className="mb-8 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
        >
          {label}
        </p>

        <div
          ref={containerRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Experience carousel"
          aria-live="off"
          tabIndex={0}
          {...interactionProps}
          className="outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
        >
          <article className="min-h-[260px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
              {item.dateRange}
              {item.location ? ` · ${item.location}` : ""}
            </p>
            <h3 className="mt-3 font-heading text-2xl font-medium tracking-tight text-[var(--text)] sm:text-3xl">
              {item.role} — {item.company}
            </h3>
            <ul className="mt-6 space-y-2.5 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {item.bullets.map((bullet, idx) => (
                <li key={idx} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs leading-6 opacity-60"
                  >
                    —
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </article>

          <CarouselControls
            total={experience.length}
            activeIndex={activeIndex}
            progress={progress}
            prefersReducedMotion={prefersReducedMotion}
            onSelect={goTo}
            onPrev={prev}
            onNext={next}
            itemLabel="role"
          />
        </div>
      </div>
    </section>
  );
}
