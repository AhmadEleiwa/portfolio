import type { ProjectItem } from "@/lib/validation/schemas";

interface ProjectsSceneProps {
  projects: ProjectItem[];
  label?: string;
}

const TAG_LABEL: Record<ProjectItem["tag"], string> = {
  ai: "AI",
  game: "Godot",
  web: "Web",
};

const TAG_COLOR: Record<ProjectItem["tag"], string> = {
  ai: "text-[var(--accent-ai)] border-[var(--accent-ai)]/30",
  game: "text-[var(--accent-game)] border-[var(--accent-game)]/30",
  web: "text-[var(--muted)] border-[var(--border)]",
};

export function ProjectsScene({ projects, label = "Projects" }: ProjectsSceneProps) {
  if (projects.length === 0) return null;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scene flex items-center justify-center px-6 py-24"
    >
      <div className="w-full max-w-4xl">
        <p
          id="projects-heading"
          className="mb-8 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
        >
          {label}
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
            >
              {project.mediaUrl ? (
                <div className="aspect-video w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.mediaUrl}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-video w-full items-center justify-center border-b border-[var(--border)] bg-[var(--bg)] px-6">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
                    {project.title}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-heading text-xl font-medium text-[var(--text)]">
                    {project.title}
                  </h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] ${TAG_COLOR[project.tag]}`}
                  >
                    {TAG_LABEL[project.tag]}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {project.description}
                </p>

                {project.stack.length > 0 ? (
                  <p className="mt-auto pt-5 font-mono text-xs text-[var(--muted)]">
                    {project.stack.join(" · ")}
                  </p>
                ) : null}

                {project.link ? (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-fit font-mono text-xs text-[var(--text)] underline underline-offset-4 hover:text-[var(--muted)]"
                  >
                    {project.link.replace(/^https?:\/\//, "")}
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
