"use client";

import { CarouselControls } from "@/components/ui/CarouselControls";
import { CarouselSwap } from "@/components/ui/CarouselSwap";
import { SceneReveal } from "@/components/ui/SceneReveal";
import { useCarousel } from "@/components/ui/useCarousel";
import type { CourseItem } from "@/lib/validation/schemas";

interface CoursesSceneProps {
  courses: CourseItem[];
  autoplaySeconds: number;
  label?: string;
}

function CourseCard({
  course,
  isHiddenCopy = false,
}: {
  course: CourseItem;
  isHiddenCopy?: boolean;
}) {
  return (
    <article className="flex min-h-[240px] flex-col justify-between rounded-2xl border border-[var(--border)] border-l-4 border-l-[var(--accent-game)] bg-[var(--surface)] p-6 sm:p-10">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="tint-game rounded-full border border-[var(--accent-game)]/30 px-3 py-1 font-mono text-xs text-[var(--accent-game)]">
            {course.provider}
          </span>
          {course.year ? (
            <span className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
              {course.year}
            </span>
          ) : null}
        </div>

        <h3 className="mt-5 font-heading text-2xl font-medium tracking-tight text-[var(--text)] sm:text-3xl">
          {course.title}
        </h3>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
        <span className="font-mono text-xs text-[var(--muted)]">
          Verified training & coursework
        </span>
        {!isHiddenCopy && course.link ? (
          <a
            href={course.link}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-[var(--accent-game)] underline underline-offset-4 transition-colors duration-200 hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
          >
            View credential
          </a>
        ) : null}
      </div>
    </article>
  );
}

export function CoursesScene({
  courses,
  autoplaySeconds,
  label = "Courses",
}: CoursesSceneProps) {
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
    total: courses.length,
    autoplaySeconds,
  });

  if (courses.length === 0) return null;

  const course = courses[activeIndex] ?? courses[0];
  const prevCourse = previousIndex !== null ? (courses[previousIndex] ?? null) : null;

  return (
    <section
      id="courses"
      aria-labelledby="courses-heading"
      className="scene flex items-center justify-center px-6 py-24"
    >
      <SceneReveal className="w-full max-w-3xl">
        <div className="mb-8 flex items-center gap-2.5">
          <span
            className="h-2 w-2 rounded-full bg-[var(--accent-game)]"
            aria-hidden="true"
          />
          <p
            id="courses-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-game)]"
          >
            {label}
          </p>
        </div>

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
          <CarouselSwap
            transitionId={transitionId}
            direction={direction}
            className="rounded-2xl"
            previous={prevCourse ? <CourseCard course={prevCourse} isHiddenCopy /> : null}
            current={<CourseCard course={course} />}
          />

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
      </SceneReveal>
    </section>
  );
}
