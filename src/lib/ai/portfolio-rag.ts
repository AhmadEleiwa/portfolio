import type { PortfolioContent, SectionId } from "@/lib/validation/schemas";

export type AssistantMode = "qa" | "fit";

export interface PortfolioChunk {
  id: string;
  sectionId: SectionId;
  category: "profile" | "skills" | "project" | "experience" | "course";
  title: string;
  text: string;
  keywords: string[];
}

export interface RetrievedChunk {
  chunk: PortfolioChunk;
  score: number;
  matchedTerms: string[];
}

export interface RoleFitBreakdown {
  matchedSkills: string[];
  unlistedKeywords: string[];
  coveragePercent: number;
}

export interface AssistantTrace {
  mode: AssistantMode;
  groundingPolicy: "strict-corpus-only";
  engine: "bm25-rag" | "bm25-rag+llm";
  latencyMs: number;
  corpusChunks: number;
  expandedTerms: string[];
  topScore: number;
}

export interface PortfolioAnswer {
  answer: string;
  highlights: string[];
  citations: Array<{
    id: string;
    title: string;
    sectionId: SectionId;
    category: PortfolioChunk["category"];
    score: number;
    snippet: string;
  }>;
  fitBreakdown?: RoleFitBreakdown;
  trace: AssistantTrace;
}

const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "do",
  "does",
  "for",
  "from",
  "has",
  "have",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "my",
  "of",
  "on",
  "or",
  "our",
  "she",
  "he",
  "that",
  "the",
  "their",
  "they",
  "this",
  "to",
  "us",
  "was",
  "we",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "will",
  "with",
  "you",
  "your",
  "about",
  "tell",
  "show",
  "looking",
  "role",
  "experience",
  "work",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  ai: ["llm", "rag", "mistral", "vision", "agent", "embedding"],
  rag: ["retrieval", "vector", "embeddings", "mistral", "grounding", "llm"],
  llm: ["ai", "rag", "agent", "mistral", "embeddings"],
  agent: ["multi-tool", "tool", "rag", "llm", "fastapi"],
  agents: ["multi-tool", "tool", "rag", "llm", "fastapi"],
  frontend: ["react", "typescript", "javascript", "ui", "seo", "tailwind"],
  backend: ["fastapi", "node", "express", "python", "rest", "supabase", "postgres"],
  fullstack: ["react", "typescript", "node", "fastapi", "supabase", "vercel"],
  "full-stack": ["react", "typescript", "node", "fastapi", "supabase", "vercel"],
  vision: ["computer", "diagnostics", "crop", "cv"],
  cv: ["computer", "vision", "diagnostics"],
  cloud: ["aws", "ec2", "vercel", "cloudflare", "cloudinary"],
  database: ["vector", "supabase", "postgresql", "mongodb"],
  databases: ["vector", "supabase", "postgresql", "mongodb"],
  speed: ["faster", "latency", "rendering", "optimization"],
  latency: ["faster", "responses", "optimization"],
  performance: ["faster", "rendering", "optimization", "latency"],
  startup: ["0-to-1", "founder", "co-founder", "launched"],
};

const KNOWN_TECH_TERMS = [
  "python",
  "typescript",
  "javascript",
  "react",
  "next.js",
  "nextjs",
  "node.js",
  "nodejs",
  "express",
  "fastapi",
  "rag",
  "llm",
  "llms",
  "vector",
  "embeddings",
  "mistral",
  "computer vision",
  "postgresql",
  "postgres",
  "supabase",
  "mongodb",
  "aws",
  "vercel",
  "cloudflare",
  "cloudinary",
  "docker",
  "kubernetes",
  "graphql",
  "pytorch",
  "tensorflow",
  "langchain",
  "langgraph",
  "evals",
  "evaluation",
  "redis",
  "tailwind",
  "rest",
  "seo",
  "c++",
  "c#",
];

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9+.#-]+/g, " ")
    .split(/\s+/)
    .map((token) => token.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

export function expandQueryTerms(query: string): {
  baseTerms: string[];
  expandedTerms: string[];
} {
  const baseTerms = Array.from(new Set(tokenize(query)));
  const expanded = new Set<string>(baseTerms);

  for (const term of baseTerms) {
    const synonyms = SYNONYM_MAP[term];
    if (synonyms) {
      for (const syn of synonyms) {
        expanded.add(syn);
      }
    }
  }

  return {
    baseTerms,
    expandedTerms: Array.from(expanded),
  };
}

export function buildPortfolioChunks(content: PortfolioContent): PortfolioChunk[] {
  const chunks: PortfolioChunk[] = [];

  chunks.push({
    id: "profile-overview",
    sectionId: "about",
    category: "profile",
    title: `${content.site.name} — Positioning & Background`,
    text: [
      content.site.headline,
      content.site.availability,
      content.site.taglines.join(", "),
      content.about.statement,
      ...content.about.paragraphs,
    ]
      .filter(Boolean)
      .join(" "),
    keywords: [...content.site.taglines, "engineering", "ai", "full-stack"],
  });

  if (content.about.skills.length > 0) {
    chunks.push({
      id: "profile-skills",
      sectionId: "about",
      category: "skills",
      title: "Technical Stack & Engineering Layers",
      text: `Core skills and tools: ${content.about.skills.join(", ")}.`,
      keywords: content.about.skills,
    });
  }

  for (const project of content.projects.filter((p) => p.visible)) {
    const text = [
      project.title,
      project.tag === "ai" ? "AI Systems" : "Full-Stack Web",
      project.description,
      project.problem ? `Problem: ${project.problem}` : "",
      project.architecture ? `Architecture: ${project.architecture}` : "",
      project.metrics.length > 0 ? `Metrics: ${project.metrics.join(", ")}` : "",
      project.stack.length > 0 ? `Stack: ${project.stack.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    chunks.push({
      id: `project-${project.id}`,
      sectionId: "projects",
      category: "project",
      title: `Project: ${project.title}`,
      text,
      keywords: [project.title, project.tag, ...project.stack, ...project.metrics],
    });
  }

  for (const exp of content.experience.filter((e) => e.visible)) {
    chunks.push({
      id: `exp-${exp.id}`,
      sectionId: "experience",
      category: "experience",
      title: `${exp.role} at ${exp.company} (${exp.dateRange})`,
      text: [exp.role, exp.company, exp.location, exp.dateRange, ...exp.bullets]
        .filter(Boolean)
        .join(" "),
      keywords: [exp.role, exp.company, exp.location],
    });
  }

  for (const course of content.courses.filter((c) => c.visible)) {
    chunks.push({
      id: `course-${course.id}`,
      sectionId: "courses",
      category: "course",
      title: `Course: ${course.title} (${course.provider})`,
      text: `${course.title} by ${course.provider} ${course.year}`.trim(),
      keywords: [course.title, course.provider, course.year],
    });
  }

  return chunks;
}

export function retrieveRelevantChunks(
  query: string,
  chunks: PortfolioChunk[],
  topK = 4
): { results: RetrievedChunk[]; expandedTerms: string[] } {
  const { baseTerms, expandedTerms } = expandQueryTerms(query);
  if (chunks.length === 0) {
    return { results: [], expandedTerms };
  }

  if (expandedTerms.length === 0) {
    return {
      results: chunks.slice(0, topK).map((chunk, idx) => ({
        chunk,
        score: Number((1 - idx * 0.1).toFixed(2)),
        matchedTerms: [],
      })),
      expandedTerms,
    };
  }

  const docTokens = chunks.map((chunk) => ({
    chunk,
    tokens: tokenize(`${chunk.title} ${chunk.text} ${chunk.keywords.join(" ")}`),
    titleTokens: new Set(tokenize(chunk.title)),
    keywordTokens: new Set(tokenize(chunk.keywords.join(" "))),
  }));

  const projectIntent = baseTerms.some((t) =>
    [
      "build",
      "built",
      "project",
      "projects",
      "system",
      "systems",
      "architecture",
    ].includes(t)
  );

  const avgLen =
    docTokens.reduce((sum, doc) => sum + doc.tokens.length, 0) / docTokens.length || 1;
  const k1 = 1.2;
  const b = 0.75;
  const nDocs = docTokens.length;

  const docFreq = new Map<string, number>();
  for (const term of expandedTerms) {
    let count = 0;
    for (const doc of docTokens) {
      if (doc.tokens.includes(term)) count += 1;
    }
    docFreq.set(term, count);
  }

  const scored: RetrievedChunk[] = docTokens.map((doc) => {
    let rawScore = 0;
    const matchedTerms: string[] = [];
    let matchedBaseCount = 0;

    const tfMap = new Map<string, number>();
    for (const tok of doc.tokens) {
      tfMap.set(tok, (tfMap.get(tok) ?? 0) + 1);
    }

    for (const term of expandedTerms) {
      const tf = tfMap.get(term) ?? 0;
      if (tf === 0) continue;

      const isBase = baseTerms.includes(term);
      if (isBase) matchedBaseCount += 1;

      const df = docFreq.get(term) ?? 0;
      const idf = Math.log(1 + (nDocs - df + 0.5) / (df + 0.5));
      const normTf =
        (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (doc.tokens.length / avgLen)));
      const weight = isBase ? 1.5 : 0.65;
      const titleBoost = doc.titleTokens.has(term) ? 1.35 : 1;
      const keywordBoost = doc.keywordTokens.has(term) ? 1.3 : 1;

      rawScore += idf * normTf * weight * titleBoost * keywordBoost;
      matchedTerms.push(term);
    }

    if (rawScore > 0) {
      rawScore *= 1 + matchedBaseCount * 0.25;
      if (projectIntent && doc.chunk.category === "project") {
        rawScore *= 1.25;
      }
    }

    return {
      chunk: doc.chunk,
      score: rawScore,
      matchedTerms: Array.from(new Set(matchedTerms)),
    };
  });

  const nonZero = scored
    .filter((item) => item.score > 0)
    .sort((a, bScore) => bScore.score - a.score);

  const selected =
    nonZero.length > 0
      ? nonZero.slice(0, topK)
      : scored.slice(0, Math.min(2, scored.length));

  const maxScore = Math.max(...selected.map((s) => s.score), 1);

  return {
    results: selected.map((item) => ({
      ...item,
      score: Number(Math.min(1, item.score / maxScore).toFixed(2)),
    })),
    expandedTerms,
  };
}

function analyzeRoleFit(
  query: string,
  content: PortfolioContent,
  chunks: PortfolioChunk[]
): RoleFitBreakdown {
  const lowerQuery = query.toLowerCase();
  const corpusText = chunks
    .map((c) => `${c.title} ${c.text} ${c.keywords.join(" ")}`)
    .join(" ")
    .toLowerCase();

  const requestedTerms = KNOWN_TECH_TERMS.filter((term) => {
    if (term === "c++" || term === "c#") {
      return lowerQuery.includes(term);
    }
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(lowerQuery);
  });

  const targetTerms =
    requestedTerms.length > 0
      ? requestedTerms
      : Array.from(new Set(tokenize(query))).slice(0, 12);

  const matchedSkills: string[] = [];
  const unlistedKeywords: string[] = [];

  for (const term of targetTerms) {
    const normalized =
      term === "nextjs"
        ? "next"
        : term === "nodejs"
          ? "node"
          : term === "llms"
            ? "llm"
            : term === "postgres"
              ? "postgresql"
              : term;

    const inCorpus =
      corpusText.includes(normalized) ||
      content.about.skills.some((s) => s.toLowerCase().includes(normalized));

    if (inCorpus) {
      matchedSkills.push(term);
    } else {
      unlistedKeywords.push(term);
    }
  }

  const total = matchedSkills.length + unlistedKeywords.length;
  const coveragePercent =
    total === 0 ? 0 : Math.round((matchedSkills.length / total) * 100);

  return {
    matchedSkills,
    unlistedKeywords,
    coveragePercent,
  };
}

function buildSnippet(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 165) return clean;
  return `${clean.slice(0, 162)}...`;
}

function synthesizeDeterministicAnswer(
  content: PortfolioContent,
  query: string,
  mode: AssistantMode,
  retrieved: RetrievedChunk[],
  fitBreakdown?: RoleFitBreakdown
): { answer: string; highlights: string[] } {
  if (mode === "fit" && fitBreakdown) {
    const highlights = retrieved
      .slice(0, 3)
      .map((r) => `${r.chunk.title}: ${buildSnippet(r.chunk.text)}`);

    if (fitBreakdown.matchedSkills.length === 0) {
      return {
        answer: `No direct stack matches were detected for those exact terms in ${content.site.name}'s published portfolio. Try pasting specific technical requirements (e.g. Python, RAG, FastAPI, TypeScript, React, AWS).`,
        highlights,
      };
    }

    const gapNote =
      fitBreakdown.unlistedKeywords.length > 0
        ? ` Unlisted in published portfolio: ${fitBreakdown.unlistedKeywords.join(", ")}.`
        : " All detected technical keywords in your prompt are backed by published portfolio items.";

    return {
      answer: `${content.site.name} matches ${fitBreakdown.matchedSkills.length} detected requirement${fitBreakdown.matchedSkills.length === 1 ? "" : "s"} (${fitBreakdown.coveragePercent}% keyword coverage: ${fitBreakdown.matchedSkills.join(", ")}).${gapNote}`,
      highlights,
    };
  }

  if (retrieved.length === 0 || retrieved[0].score === 0) {
    return {
      answer: `${content.site.name} is an AI Engineer & Full-Stack Developer focused on production RAG pipelines, multi-tool LLM agents, and React/TypeScript/FastAPI delivery. Ask about a specific project (Plantie, Luxolis, CandySweet, POS System) or skill.`,
      highlights: [],
    };
  }

  const primary = retrieved[0];
  const secondary = retrieved.slice(1, 3);
  const highlights = retrieved
    .slice(0, 3)
    .map((r) => `${r.chunk.title} — ${buildSnippet(r.chunk.text)}`);

  const lead = `Based on ${primary.chunk.title}, ${buildSnippet(primary.chunk.text)}`;
  const followUp =
    secondary.length > 0
      ? ` Related evidence also appears in ${secondary.map((s) => s.chunk.title).join(" and ")}.`
      : "";

  return {
    answer: `${lead}${followUp}`,
    highlights,
  };
}

export async function answerPortfolioQuery(
  content: PortfolioContent,
  query: string,
  mode: AssistantMode = "qa"
): Promise<PortfolioAnswer> {
  const startedAt = performance.now();
  const chunks = buildPortfolioChunks(content);
  const { results, expandedTerms } = retrieveRelevantChunks(query, chunks, 4);
  const fitBreakdown =
    mode === "fit" ? analyzeRoleFit(query, content, chunks) : undefined;

  const { answer, highlights } = synthesizeDeterministicAnswer(
    content,
    query,
    mode,
    results,
    fitBreakdown
  );

  const latencyMs = Number(Math.max(0.1, performance.now() - startedAt).toFixed(2));

  return {
    answer,
    highlights,
    citations: results.map((item) => ({
      id: item.chunk.id,
      title: item.chunk.title,
      sectionId: item.chunk.sectionId,
      category: item.chunk.category,
      score: item.score,
      snippet: buildSnippet(item.chunk.text),
    })),
    fitBreakdown,
    trace: {
      mode,
      groundingPolicy: "strict-corpus-only",
      engine: "bm25-rag",
      latencyMs,
      corpusChunks: chunks.length,
      expandedTerms,
      topScore: results[0]?.score ?? 0,
    },
  };
}
