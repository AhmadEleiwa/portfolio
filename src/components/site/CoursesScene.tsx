"use client";

import { useEffect, useRef, useState } from "react";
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
  onViewCertificate,
}: {
  course: CourseItem;
  isHiddenCopy?: boolean;
  onViewCertificate?: (course: CourseItem) => void;
}) {
  const hasCert = Boolean(course.certificateUrl);

  return (
    <article className="flex min-h-[260px] flex-col justify-between rounded-2xl border border-[var(--border)] border-l-4 border-l-[var(--accent-game)] bg-[var(--surface)] p-6 sm:p-8">
      <div
        className={
          hasCert ? "grid gap-6 md:grid-cols-[1.2fr_0.9fr] md:items-stretch" : ""
        }
      >
        <div className="flex flex-col justify-between">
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

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-4">
            {!isHiddenCopy && hasCert && onViewCertificate ? (
              <button
                type="button"
                onClick={() => onViewCertificate(course)}
                className="tint-game rounded-xl border border-[var(--accent-game)]/35 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--accent-game)] transition-colors duration-200 hover:border-[var(--accent-game)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
              >
                View certificate
              </button>
            ) : null}

            {!isHiddenCopy && course.link ? (
              <a
                href={course.link}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[var(--muted)] underline underline-offset-4 transition-colors duration-200 hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
              >
                View credential
              </a>
            ) : null}

            {!hasCert && !course.link ? (
              <span className="font-mono text-xs text-[var(--muted)]">
                Verified training & coursework
              </span>
            ) : null}
          </div>
        </div>

        {hasCert ? (
          <div className="flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                Certificate Preview
              </span>
              {!isHiddenCopy ? (
                <a
                  href={course.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-game)] hover:underline"
                >
                  Open PDF
                </a>
              ) : null}
            </div>

            <div className="relative aspect-[4/3] w-full bg-[var(--bg)]">
              {!isHiddenCopy ? (
                <iframe
                  src={`${course.certificateUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                  title={`${course.title} certificate preview`}
                  loading="lazy"
                  className="pointer-events-none h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-xs text-[var(--muted)]">
                  PDF Certificate
                </div>
              )}

              {!isHiddenCopy && onViewCertificate ? (
                <button
                  type="button"
                  onClick={() => onViewCertificate(course)}
                  aria-label={`Open full certificate for ${course.title}`}
                  className="absolute inset-0 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--text)]"
                />
              ) : null}
            </div>
          </div>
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
  const [viewingCourse, setViewingCourse] = useState<CourseItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!viewingCourse) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewingCourse(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [viewingCourse]);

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
    paused: Boolean(viewingCourse),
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
      <SceneReveal className="w-full max-w-4xl">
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
            current={
              <CourseCard
                course={course}
                onViewCertificate={(item) => setViewingCourse(item)}
              />
            }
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

      {viewingCourse?.certificateUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${viewingCourse.title} certificate`}
          className="overlay-enter fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6"
          onClick={() => setViewingCourse(null)}
        >
          <div
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                  {viewingCourse.provider}
                  {viewingCourse.year ? ` · ${viewingCourse.year}` : ""}
                </p>
                <h4 className="truncate font-heading text-base font-medium text-[var(--text)]">
                  {viewingCourse.title}
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={viewingCourse.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
                >
                  Open in new tab
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setViewingCourse(null)}
                  className="rounded-xl bg-[var(--inverse-bg)] px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
                >
                  Close
                </button>
              </div>
            </div>

            <iframe
              src={viewingCourse.certificateUrl}
              title={viewingCourse.title}
              className="h-full w-full flex-1 border-0 bg-[var(--bg)]"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
