"use client";

import { useMemo, useState } from "react";
import { CarouselControls } from "@/components/ui/CarouselControls";
import { useCarousel } from "@/components/ui/useCarousel";
import type { ProjectItem, ProjectTag } from "@/lib/validation/schemas";

interface ProjectsSceneProps {
  projects: ProjectItem[];
  autoplaySeconds: number;
  label?: string;
}

const TAG_LABEL: Record<ProjectTag, string> = {
  ai: "AI",
  game: "Godot",
  web: "Web",
};

const TAG_COLOR: Record<ProjectTag, string> = {
  ai: "text-[var(--accent-ai)] border-[var(--accent-ai)]/35",
  game: "text-[var(--accent-game)] border-[var(--accent-game)]/35",
  web: "text-[var(--muted)] border-[var(--border)]",
};

function ProjectCard({
  project,
  isPeek = false,
}: {
  project: ProjectItem;
  isPeek?: boolean;
}) {
  return (
    <article
      aria-hidden={isPeek ? true : undefined}
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] ${
        isPeek ? "pointer-events-none select-none opacity-35" : ""
      }`}
    >
      <div className="aspect-[16/9] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]">
        {project.mediaUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.mediaUrl}
            alt={isPeek ? "" : project.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-between px-6 py-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              {TAG_LABEL[project.tag]}
            </span>
            <span className="font-heading text-lg font-medium text-[var(--text)] opacity-30">
              {project.title}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-xl font-medium tracking-tight text-[var(--text)] sm:text-2xl">
            {project.title}
          </h3>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] ${TAG_COLOR[project.tag]}`}
          >
            {TAG_LABEL[project.tag]}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          {project.description}
        </p>

        {project.stack.length > 0 ? (
          <p className="mt-auto pt-5 font-mono text-xs text-[var(--muted)]">
            {project.stack.join(" · ")}
          </p>
        ) : null}

        {!isPeek && project.link ? (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-fit font-mono text-xs text-[var(--text)] underline underline-offset-4 hover:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
          >
            {project.link.replace(/^https?:\/\//, "")}
          </a>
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
    progress,
    prefersReducedMotion,
    next,
    prev,
    goTo,
    interactionProps,
  } = useCarousel({
    total: filtered.length,
    autoplaySeconds,
  });

  if (projects.length === 0) return null;

  const currentProject = filtered[activeIndex] ?? filtered[0];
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
      <div className="w-full max-w-5xl">
        <div className="mx-auto mb-8 flex max-w-2xl flex-wrap items-center justify-between gap-4">
          <p
            id="projects-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
          >
            {label}
          </p>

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
                  goTo(0);
                }}
                aria-pressed={selectedTag === "all"}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)] ${
                  selectedTag === "all"
                    ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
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
                    goTo(0);
                  }}
                  aria-pressed={selectedTag === tag}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)] ${
                    selectedTag === tag
                      ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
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
                className="hidden w-56 shrink-0 text-left transition-opacity hover:opacity-60 md:block lg:w-72"
              >
                <ProjectCard project={filtered[prevIndex]} isPeek />
              </button>
            ) : (
              <div className="hidden w-56 shrink-0 md:block lg:w-72" aria-hidden="true" />
            )}

            <div className="w-full max-w-2xl shrink-0">
              {currentProject ? <ProjectCard project={currentProject} /> : null}
            </div>

            {showRightPeek ? (
              <button
                type="button"
                onClick={next}
                aria-label="Next project"
                tabIndex={-1}
                className="hidden w-56 shrink-0 text-left transition-opacity hover:opacity-60 md:block lg:w-72"
              >
                <ProjectCard project={filtered[nextIndex]} isPeek />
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
      </div>
    </section>
  );
}
