"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CarouselControls } from "@/components/ui/CarouselControls";
import { CarouselSwap } from "@/components/ui/CarouselSwap";
import { SceneReveal } from "@/components/ui/SceneReveal";
import { useCarousel } from "@/components/ui/useCarousel";
import type { ProjectItem, ProjectTag } from "@/lib/validation/schemas";

interface ProjectsSceneProps {
  projects: ProjectItem[];
  autoplaySeconds: number;
  label?: string;
}

const TAG_LABEL: Record<ProjectTag, string> = {
  ai: "AI Systems",
  web: "Full-Stack",
};

const TAG_PILL_STYLE: Record<ProjectTag, string> = {
  ai: "tint-ai text-[var(--accent-ai)] border-[var(--accent-ai)]/35",
  web: "tint-game text-[var(--accent-game)] border-[var(--accent-game)]/35",
};

const TAG_TOP_BAR: Record<ProjectTag, string> = {
  ai: "bg-[var(--accent-ai)]",
  web: "bg-[var(--accent-game)]",
};

const TAG_MEDIA_BG: Record<ProjectTag, string> = {
  ai: "tint-ai-soft",
  web: "tint-game-soft",
};

function ProjectCard({
  project,
  index,
  isPeek = false,
  onOpenCaseStudy,
}: {
  project: ProjectItem;
  index: number;
  isPeek?: boolean;
  onOpenCaseStudy?: (project: ProjectItem) => void;
}) {
  const numberLabel = String(index + 1).padStart(2, "0");
  const hasCaseStudy = Boolean(
    project.problem || project.architecture || project.metrics.length > 0
  );
  const showRepoLink = Boolean(project.repoUrl && project.repoUrl !== project.link);

  return (
    <article
      aria-hidden={isPeek ? true : undefined}
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 ${
        isPeek
          ? "pointer-events-none select-none opacity-35"
          : "hover:border-[var(--text)]/40"
      }`}
    >
      <div className={`h-1 w-full ${TAG_TOP_BAR[project.tag]}`} aria-hidden="true" />

      <div
        className={`aspect-[16/9] w-full overflow-hidden border-b border-[var(--border)] ${TAG_MEDIA_BG[project.tag]}`}
      >
        {project.mediaUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.mediaUrl}
            alt={isPeek ? "" : project.title}
            loading={isPeek ? "lazy" : "eager"}
            decoding="async"
            className="h-full w-full bg-[var(--bg)] object-contain"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--muted)]">
                PROJECT / {numberLabel}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${TAG_PILL_STYLE[project.tag]}`}
              >
                {TAG_LABEL[project.tag]}
              </span>
            </div>

            <div className="my-auto py-2">
              <p className="font-heading text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                {project.title}
              </p>
            </div>

            {project.stack.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-xl font-medium tracking-tight text-[var(--text)] sm:text-2xl">
            {project.title}
          </h3>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] ${TAG_PILL_STYLE[project.tag]}`}
          >
            {TAG_LABEL[project.tag]}
          </span>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          {project.description}
        </p>

        {project.metrics.length > 0 ? (
          <ul aria-label="Key impact metrics" className="mt-4 flex flex-wrap gap-1.5">
            {project.metrics.slice(0, 3).map((metric) => (
              <li
                key={metric}
                className={`rounded-lg border px-2.5 py-0.5 font-mono text-[11px] ${
                  project.tag === "ai"
                    ? "tint-ai border-[var(--accent-ai)]/25 text-[var(--accent-ai)]"
                    : "tint-game border-[var(--accent-game)]/25 text-[var(--accent-game)]"
                }`}
              >
                {metric}
              </li>
            ))}
          </ul>
        ) : null}

        {project.stack.length > 0 ? (
          <p className="mt-auto pt-5 font-mono text-xs text-[var(--muted)]">
            {project.stack.join(" · ")}
          </p>
        ) : null}

        {!isPeek && (hasCaseStudy || project.link || project.repoUrl) ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
            {hasCaseStudy && onOpenCaseStudy ? (
              <button
                type="button"
                onClick={() => onOpenCaseStudy(project)}
                className="tint-ai rounded-xl border border-[var(--accent-ai)]/35 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-ai)] transition-colors duration-200 hover:border-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
              >
                Case study
              </button>
            ) : null}

            {project.link ? (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[var(--text)] underline underline-offset-4 transition-colors duration-200 hover:text-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
              >
                {project.link.includes("github.com") ? "GitHub ↗" : "Live demo ↗"}
              </a>
            ) : null}

            {showRepoLink ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[var(--muted)] underline underline-offset-4 transition-colors duration-200 hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
              >
                Repository ↗
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function ProjectsScene({
  projects,
  autoplaySeconds,
  label = "Projects",
}: ProjectsSceneProps) {
  const [selectedTag, setSelectedTag] = useState<ProjectTag | "all">("all");
  const [viewingProject, setViewingProject] = useState<ProjectItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!viewingProject) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewingProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [viewingProject]);

  const availableTags = useMemo(() => {
    const seen = new Set<ProjectTag>();
    for (const project of projects) {
      seen.add(project.tag);
    }
    return Array.from(seen);
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedTag === "all") return projects;
    return projects.filter((p) => p.tag === selectedTag);
  }, [projects, selectedTag]);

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
    reset,
    interactionProps,
  } = useCarousel({
    total: filtered.length,
    autoplaySeconds,
    paused: Boolean(viewingProject),
  });

  if (projects.length === 0) return null;

  const currentProject = filtered[activeIndex] ?? filtered[0];
  const previousProject =
    previousIndex !== null ? (filtered[previousIndex] ?? null) : null;
  const prevIndex = (activeIndex - 1 + filtered.length) % filtered.length;
  const nextIndex = (activeIndex + 1) % filtered.length;
  const showLeftPeek = filtered.length >= 3;
  const showRightPeek = filtered.length >= 2;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scene flex items-center justify-center overflow-x-clip px-6 py-24"
    >
      <SceneReveal className="w-full max-w-5xl">
        <div className="mx-auto mb-8 flex max-w-2xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 rounded-full bg-[var(--accent-ai)]"
              aria-hidden="true"
            />
            <p
              id="projects-heading"
              className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-ai)]"
            >
              {label}
            </p>
          </div>

          {availableTags.length > 1 ? (
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedTag("all");
                  reset();
                }}
                aria-pressed={selectedTag === "all"}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)] ${
                  selectedTag === "all"
                    ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--text)] hover:text-[var(--text)]"
                }`}
              >
                All
              </button>
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedTag(tag);
                    reset();
                  }}
                  aria-pressed={selectedTag === tag}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)] ${
                    selectedTag === tag
                      ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--text)] hover:text-[var(--text)]"
                  }`}
                >
                  {TAG_LABEL[tag]}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div
          ref={containerRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Projects carousel"
          aria-live="off"
          tabIndex={0}
          {...interactionProps}
          className="outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
        >
          <div className="flex items-stretch justify-center gap-6">
            {showLeftPeek ? (
              <button
                type="button"
                onClick={prev}
                aria-label="Previous project"
                tabIndex={-1}
                className="hidden w-56 shrink-0 text-left transition-all duration-300 hover:scale-[0.98] hover:opacity-70 md:block lg:w-72"
              >
                <ProjectCard project={filtered[prevIndex]} index={prevIndex} isPeek />
              </button>
            ) : (
              <div className="hidden w-56 shrink-0 md:block lg:w-72" aria-hidden="true" />
            )}

            <CarouselSwap
              transitionId={transitionId}
              direction={direction}
              className="w-full max-w-2xl shrink-0 rounded-2xl"
              previous={
                previousProject && previousIndex !== null ? (
                  <ProjectCard project={previousProject} index={previousIndex} isPeek />
                ) : null
              }
              current={
                currentProject ? (
                  <ProjectCard
                    project={currentProject}
                    index={activeIndex}
                    onOpenCaseStudy={(item) => setViewingProject(item)}
                  />
                ) : null
              }
            />

            {showRightPeek ? (
              <button
                type="button"
                onClick={next}
                aria-label="Next project"
                tabIndex={-1}
                className="hidden w-56 shrink-0 text-left transition-all duration-300 hover:scale-[0.98] hover:opacity-70 md:block lg:w-72"
              >
                <ProjectCard project={filtered[nextIndex]} index={nextIndex} isPeek />
              </button>
            ) : (
              <div className="hidden w-56 shrink-0 md:block lg:w-72" aria-hidden="true" />
            )}
          </div>

          <div className="mx-auto max-w-2xl">
            <CarouselControls
              total={filtered.length}
              activeIndex={activeIndex}
              progress={progress}
              prefersReducedMotion={prefersReducedMotion}
              onSelect={goTo}
              onPrev={prev}
              onNext={next}
              itemLabel="project"
            />
          </div>
        </div>
      </SceneReveal>

      {viewingProject ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${viewingProject.title} case study`}
          className="overlay-enter fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6"
          onClick={() => setViewingProject(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`h-1 w-full ${TAG_TOP_BAR[viewingProject.tag]}`} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-6 py-4">
              <div className="min-w-0">
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${TAG_PILL_STYLE[viewingProject.tag]}`}
                >
                  {TAG_LABEL[viewingProject.tag]}
                </span>
                <h4 className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[var(--text)]">
                  {viewingProject.title}
                </h4>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setViewingProject(null)}
                className="rounded-xl bg-[var(--inverse-bg)] px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
              >
                Close
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto p-6">
              {viewingProject.mediaUrl ? (
                <div className="aspect-[16/9] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={viewingProject.mediaUrl}
                    alt={viewingProject.title}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : null}

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                  Overview
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)] sm:text-base">
                  {viewingProject.description}
                </p>
              </div>

              {viewingProject.metrics.length > 0 ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    Measured Impact
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {viewingProject.metrics.map((metric) => (
                      <li
                        key={metric}
                        className="tint-ai rounded-xl border border-[var(--accent-ai)]/30 px-3 py-1 font-mono text-xs text-[var(--accent-ai)]"
                      >
                        {metric}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {viewingProject.problem ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent-game)]">
                    Engineering Problem
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                    {viewingProject.problem}
                  </p>
                </div>
              ) : null}

              {viewingProject.architecture ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent-ai)]">
                    System Architecture
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                    {viewingProject.architecture}
                  </p>
                </div>
              ) : null}

              {viewingProject.stack.length > 0 ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    Tech Stack
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {viewingProject.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs text-[var(--text)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {viewingProject.link || viewingProject.repoUrl ? (
                <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
                  {viewingProject.link ? (
                    <a
                      href={viewingProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl bg-[var(--inverse-bg)] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)] hover:opacity-90"
                    >
                      {viewingProject.link.includes("github.com")
                        ? "View on GitHub ↗"
                        : "Open Live Demo ↗"}
                    </a>
                  ) : null}
                  {viewingProject.repoUrl &&
                  viewingProject.repoUrl !== viewingProject.link ? (
                    <a
                      href={viewingProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[var(--text)] hover:border-[var(--text)]"
                    >
                      Source Code ↗
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
