import type { AboutConfig } from "@/lib/validation/schemas";

interface AboutSceneProps {
  about: AboutConfig;
  label?: string;
}

export function AboutScene({ about, label = "About" }: AboutSceneProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scene flex items-center justify-center px-6 py-24"
    >
      <div className="w-full max-w-3xl">
        <p
          id="about-heading"
          className="mb-6 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
        >
          {label}
        </p>

        <h2 className="font-heading text-2xl font-medium leading-snug tracking-tight text-[var(--text)] sm:text-3xl md:text-4xl">
          {about.statement}
        </h2>

        {about.paragraphs.length > 0 ? (
          <div className="mt-6 space-y-3 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {about.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        ) : null}

        {about.skills.length > 0 ? (
          <div className="mt-10">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Stack
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="Technical skills">
              {about.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
