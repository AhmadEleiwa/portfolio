import type { SiteConfig } from "@/lib/validation/schemas";

interface HeroSceneProps {
  site: SiteConfig;
  nextSectionId?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "AI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function HeroScene({ site, nextSectionId }: HeroSceneProps) {
  const initials = getInitials(site.name);

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="scene relative flex flex-col items-center justify-center px-6 pt-14"
    >
      <div className="hero-enter flex max-w-2xl flex-col items-center text-center">
        <div className="mb-8 h-28 w-28 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)] sm:h-32 sm:w-32">
          {site.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={site.photoUrl}
              alt={site.name}
              width={128}
              height={128}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full w-full items-center justify-center font-heading text-2xl font-medium tracking-tight text-[var(--muted)]"
            >
              {initials}
            </div>
          )}
        </div>

        <h1 className="font-heading text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl md:text-6xl">
          {site.name}
        </h1>

        {site.taglines.length > 0 ? (
          <ul
            aria-label="Roles"
            className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
          >
            {site.taglines.map((tag, index) => {
              const isGame = /godot|game/i.test(tag);
              const isAi = /ai|llm|ml|rag/i.test(tag);
              const accentColor = isGame
                ? "text-[var(--accent-game)]"
                : isAi
                  ? "text-[var(--accent-ai)]"
                  : "text-[var(--text)]";

              return (
                <li
                  key={`${tag}-${index}`}
                  className={`rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs uppercase tracking-[0.08em] ${accentColor}`}
                >
                  {tag}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {nextSectionId ? (
        <a
          href={`#${nextSectionId}`}
          aria-label="Scroll to next section"
          className="hero-enter absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)]"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
            Scroll
          </span>
          <span className="h-7 w-px bg-[var(--border)]" aria-hidden="true" />
        </a>
      ) : null}
    </section>
  );
}
