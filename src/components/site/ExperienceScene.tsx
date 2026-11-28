import type { ExperienceItem } from "@/lib/validation/schemas";

interface ExperienceSceneProps {
  experience: ExperienceItem[];
  label?: string;
}

export function ExperienceScene({
  experience,
  label = "Experience",
}: ExperienceSceneProps) {
  if (experience.length === 0) return null;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scene flex items-center justify-center px-6 py-24"
    >
      <div className="w-full max-w-3xl">
        <p
          id="experience-heading"
          className="mb-8 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
        >
          {label}
        </p>

        <div className="space-y-4">
          {experience.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
            >
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                {item.dateRange}
                {item.location ? ` · ${item.location}` : ""}
              </p>
              <h3 className="mt-2 font-heading text-xl font-medium text-[var(--text)] sm:text-2xl">
                {item.role} — {item.company}
              </h3>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                {item.bullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
