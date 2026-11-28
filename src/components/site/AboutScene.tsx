import { SceneReveal } from "@/components/ui/SceneReveal";
import type { AboutConfig } from "@/lib/validation/schemas";

interface AboutSceneProps {
  about: AboutConfig;
  label?: string;
}

const AI_SKILL_PATTERN = /python|rag|llm|vector|fastapi|ai|ml|mistral|vision|embedding/i;

export function AboutScene({ about, label = "About" }: AboutSceneProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scene flex items-center justify-center border-y border-[var(--border)] bg-[var(--surface)] px-6 py-24"
    >
      <SceneReveal className="w-full max-w-3xl">
        <div className="mb-6 flex items-center gap-2.5">
          <span
            className="h-2 w-2 rounded-full bg-[var(--accent-ai)]"
            aria-hidden="true"
          />
          <p
            id="about-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-ai)]"
          >
            {label}
          </p>
        </div>

        <h2 className="border-l-2 border-[var(--accent-ai)] pl-5 font-heading text-2xl font-medium leading-snug tracking-tight text-[var(--text)] sm:text-3xl md:text-4xl">
          {about.statement}
        </h2>

        {about.paragraphs.length > 0 ? (
          <div className="mt-6 space-y-3 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {about.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        ) : null}

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 transition-colors duration-200 hover:border-[var(--accent-ai)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Degree
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text)]">
              B.Sc. Computer Systems Engineering
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
              AAUP · July 2024
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 transition-colors duration-200 hover:border-[var(--accent-ai)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Focus
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text)]">
              Full-Stack, RAG & LLMs
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--accent-ai)]">
              Production AI Systems
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 transition-colors duration-200 hover:border-[var(--accent-game)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Based in
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text)]">
              Jenin, Palestine
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--accent-game)]">
              Software & AI Systems
            </p>
          </div>
        </div>

        {about.skills.length > 0 ? (
          <div className="mt-9">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Technical Stack
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="Technical skills">
              {about.skills.map((skill) => {
                const isAiSkill = AI_SKILL_PATTERN.test(skill);
                return (
                  <li
                    key={skill}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                      isAiSkill
                        ? "tint-ai border-[var(--accent-ai)]/30 text-[var(--accent-ai)] hover:border-[var(--accent-ai)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--text)]"
                    }`}
                  >
                    {skill}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </SceneReveal>
    </section>
  );
}
