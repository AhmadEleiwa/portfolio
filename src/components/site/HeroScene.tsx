import type { SiteConfig } from "@/lib/validation/schemas";
import { OpenAssistantButton } from "./AssistantContext";

interface HeroSceneProps {
  site: SiteConfig;
  nextSectionId?: string;
  hasProjects?: boolean;
  hasContact?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "AI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function HeroScene({
  site,
  nextSectionId,
  hasProjects = true,
  hasContact = true,
}: HeroSceneProps) {
  const initials = getInitials(site.name);

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="scene relative flex flex-col items-center justify-center px-6 pt-16 pb-20"
    >
      <div className="hero-enter flex max-w-2xl flex-col items-center text-center">
        {site.availability ? (
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 font-mono text-[11px] tracking-[0.04em] text-[var(--muted)]">
            <span
              className="h-2 w-2 rounded-full bg-[var(--accent-ai)]"
              aria-hidden="true"
            />
            <span>{site.availability}</span>
          </div>
        ) : null}

        <div className="mb-7 h-28 w-28 overflow-hidden rounded-full border-2 border-[var(--border)] bg-[var(--surface)] p-1 transition-colors duration-300 hover:border-[var(--accent-ai)] sm:h-32 sm:w-32">
          <div className="h-full w-full overflow-hidden rounded-full bg-[var(--bg)]">
            {site.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={site.photoUrl}
                alt={site.name}
                width={128}
                height={128}
                decoding="async"
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="tint-ai flex h-full w-full items-center justify-center font-heading text-2xl font-semibold tracking-tight text-[var(--accent-ai)]"
              >
                {initials}
              </div>
            )}
          </div>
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
              const isAi = /ai|llm|ml|rag/i.test(tag);
              const pillStyle = isAi
                ? "tint-ai border-[var(--accent-ai)]/35 text-[var(--accent-ai)]"
                : "tint-game border-[var(--accent-game)]/35 text-[var(--accent-game)]";
              const dotColor = isAi ? "bg-[var(--accent-ai)]" : "bg-[var(--accent-game)]";

              return (
                <li
                  key={`${tag}-${index}`}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-xs uppercase tracking-[0.08em] transition-transform duration-200 hover:-translate-y-0.5 ${pillStyle}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                    aria-hidden="true"
                  />
                  <span>{tag}</span>
                </li>
              );
            })}
          </ul>
        ) : null}

        {site.headline ? (
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {site.headline}
          </p>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {hasProjects ? (
            <a
              href="#projects"
              className="rounded-xl bg-[var(--inverse-bg)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--inverse-text)] transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
            >
              View AI Systems
            </a>
          ) : null}

          <OpenAssistantButton
            label="Ask AI About Me"
            className="tint-ai rounded-xl border border-[var(--accent-ai)]/40 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent-ai)] transition-colors duration-200 hover:border-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
          />

          {site.resumeUrl ? (
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--text)] transition-colors duration-200 hover:border-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
            >
              Resume / CV
            </a>
          ) : null}

          {hasContact ? (
            <a
              href="#contact"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)] transition-colors duration-200 hover:border-[var(--text)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]"
            >
              Contact
            </a>
          ) : null}
        </div>
      </div>

      {nextSectionId ? (
        <a
          href={`#${nextSectionId}`}
          aria-label="Scroll to next section"
          className="hero-enter group absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[var(--muted)] transition-colors duration-200 hover:text-[var(--accent-ai)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text)] sm:flex"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
            Scroll
          </span>
          <span
            className="h-6 w-[2px] rounded-full bg-[var(--border)] transition-all duration-200 group-hover:h-8 group-hover:bg-[var(--accent-ai)]"
            aria-hidden="true"
          />
        </a>
      ) : null}
    </section>
  );
}
