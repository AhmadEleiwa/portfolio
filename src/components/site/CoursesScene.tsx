"use client";

import { CarouselControls } from "@/components/ui/CarouselControls";
import { useCarousel } from "@/components/ui/useCarousel";
import type { CourseItem } from "@/lib/validation/schemas";

interface CoursesSceneProps {
  courses: CourseItem[];
  autoplaySeconds: number;
  label?: string;
}

export function CoursesScene({
  courses,
  autoplaySeconds,
  label = "Courses",
}: CoursesSceneProps) {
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
    total: courses.length,
    autoplaySeconds,
  });

  if (courses.length === 0) return null;

  const course = courses[activeIndex] ?? courses[0];

  return (
    <section
      id="courses"
      aria-labelledby="courses-heading"
      className="scene flex items-center justify-center px-6 py-24"
    >
      <div className="w-full max-w-3xl">
        <p
          id="courses-heading"
          className="mb-8 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
        >
          {label}
        </p>

        <div
          ref={containerRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Courses carousel"
          aria-live="off"
          tabIndex={0}
          {...interactionProps}
          className="outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
        >
          <article className="flex min-h-[220px] flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                {course.provider}
                {course.year ? ` · ${course.year}` : ""}
              </p>
              <h3 className="mt-3 font-heading text-2xl font-medium tracking-tight text-[var(--text)] sm:text-3xl">
                {course.title}
              </h3>
            </div>

            {course.link ? (
              <a
                href={course.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-fit font-mono text-xs text-[var(--text)] underline underline-offset-4 hover:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
              >
                View credential
              </a>
            ) : null}
          </article>

          <CarouselControls
            total={courses.length}
            activeIndex={activeIndex}
            progress={progress}
            prefersReducedMotion={prefersReducedMotion}
            onSelect={goTo}
            onPrev={prev}
            onNext={next}
            itemLabel="course"
          />
        </div>
      </div>
    </section>
  );
}
