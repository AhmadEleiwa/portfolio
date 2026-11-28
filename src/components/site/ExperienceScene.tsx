"use client";

import { CarouselControls } from "@/components/ui/CarouselControls";
import { CarouselSwap } from "@/components/ui/CarouselSwap";
import { SceneReveal } from "@/components/ui/SceneReveal";
import { useCarousel } from "@/components/ui/useCarousel";
import type { ExperienceItem } from "@/lib/validation/schemas";

interface ExperienceSceneProps {
  experience: ExperienceItem[];
  autoplaySeconds: number;
  label?: string;
}

function ExperienceCard({ item }: { item: ExperienceItem }) {
  return (
    <article className="min-h-[280px] rounded-2xl border border-[var(--border)] border-l-4 border-l-[var(--accent-ai)] bg-[var(--bg)] p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="tint-ai rounded-full border border-[var(--accent-ai)]/30 px-3 py-1 font-mono text-xs text-[var(--accent-ai)]">
          {item.dateRange}
        </span>
        {item.location ? (
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
            {item.location}
          </span>
        ) : null}
      </div>

      <h3 className="mt-4 font-heading text-2xl font-medium tracking-tight text-[var(--text)] sm:text-3xl">
        {item.role} — {item.company}
      </h3>

      <ul className="mt-6 space-y-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
        {item.bullets.map((bullet, idx) => (
          <li key={idx} className="flex gap-3">
            <span
              aria-hidden="true"
              className="font-mono text-xs leading-6 text-[var(--accent-ai)]"
            >
              —
            </span>
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function ExperienceScene({
  experience,
  autoplaySeconds,
  label = "Experience",
}: ExperienceSceneProps) {
  const {
    containerRef,
    activeIndex,
    previousIndex,
    direction,
    transitionId,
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
  const prevItem = previousIndex !== null ? (experience[previousIndex] ?? null) : null;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scene flex items-center justify-center border-y border-[var(--border)] bg-[var(--surface)] px-6 py-24"
    >
      <SceneReveal className="w-full max-w-3xl">
        <div className="mb-8 flex items-center gap-2.5">
          <span
            className="h-2 w-2 rounded-full bg-[var(--accent-ai)]"
            aria-hidden="true"
          />
          <p
            id="experience-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-ai)]"
          >
            {label}
          </p>
        </div>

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
          <CarouselSwap
            transitionId={transitionId}
            direction={direction}
            className="rounded-2xl"
            previous={prevItem ? <ExperienceCard item={prevItem} /> : null}
            current={<ExperienceCard item={item} />}
          />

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
      </SceneReveal>
    </section>
  );
}
