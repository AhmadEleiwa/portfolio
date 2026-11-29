import { SceneReveal } from "@/components/ui/SceneReveal";
import type { AboutConfig } from "@/lib/validation/schemas";

interface AboutSceneProps {
  about: AboutConfig;
  label?: string;
}

const AI_SKILL_PATTERN =
  /\b(python|rag|llm|llms|vector|fastapi|ai|ml|mistral|vision|embedding|embeddings|agent|agents|eval|evals|langchain|langgraph|openai|gemini|pytorch|huggingface)\b|vector databases|computer vision|llm integration/i;
const INFRA_SKILL_PATTERN =
  /\b(supabase|postgres|postgresql|mongo|mongodb|redis|aws|ec2|vercel|cloudflare|cloudinary|docker|git|github|postman|ci|cd|linux|upstash|firebase)\b/i;

function groupSkills(skills: string[]) {
  const ai: string[] = [];
  const fullStack: string[] = [];
  const infra: string[] = [];

  for (const skill of skills) {
    if (AI_SKILL_PATTERN.test(skill)) {
      ai.push(skill);
    } else if (INFRA_SKILL_PATTERN.test(skill)) {
      infra.push(skill);
    } else {
      fullStack.push(skill);
    }
  }

  return [
    { id: "ai", title: "AI, RAG & Agents", accent: "ai" as const, items: ai },
    {
      id: "fullstack",
      title: "Full-Stack Product",
      accent: "default" as const,
      items: fullStack,
    },
    { id: "infra", title: "Data & Cloud Infra", accent: "game" as const, items: infra },
  ].filter((group) => group.items.length > 0);
}

export function AboutScene({ about, label = "About" }: AboutSceneProps) {
  const skillGroups = groupSkills(about.skills);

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
              Core Edge
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text)]">
              RAG, Multi-Tool Agents & LLMs
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--accent-ai)]">
              Grounded Production AI
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 transition-colors duration-200 hover:border-[var(--accent-game)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Delivery
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text)]">
              0-to-1 Full-Stack Products
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--accent-game)]">
              TypeScript · React · FastAPI
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 transition-colors duration-200 hover:border-[var(--accent-ai)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Foundation
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text)]">
              B.Sc. Computer Systems Eng.
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
              AAUP · Jenin · Remote Ready
            </p>
          </div>
        </div>

        {skillGroups.length > 0 ? (
          <div className="mt-9 space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Technical Stack by Layer
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {skillGroups.map((group) => (
                <div
                  key={group.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4"
                >
                  <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    {group.title}
                  </p>
                  <ul className="flex flex-wrap gap-1.5" aria-label={group.title}>
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-200 ${
                          group.accent === "ai"
                            ? "tint-ai border-[var(--accent-ai)]/30 text-[var(--accent-ai)]"
                            : group.accent === "game"
                              ? "tint-game border-[var(--accent-game)]/25 text-[var(--text)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                        }`}
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </SceneReveal>
    </section>
  );
}
