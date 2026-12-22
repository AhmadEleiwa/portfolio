import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginRequest } from "@/lib/auth/login";
import { requireAdminSession } from "@/lib/auth/session";

const tailorRequestSchema = z.object({
  targetRole: z.string().trim().min(1, "Target role is required").max(100),
  jobDescription: z.string().trim().max(4000).default(""),
  technicalSkills: z.string().trim().max(600).default(""),
});

function buildDeterministicSummary(
  targetRole: string,
  jobDescription: string,
  technicalSkills: string
): { summary: string; matchedKeywords: string[] } {
  const skillsList = technicalSkills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const jdLower = jobDescription.toLowerCase();
  const matchedKeywords = skillsList
    .filter((skill) => {
      const clean = skill.toLowerCase().replace(/\s*\(.*?\)/g, "").trim();
      return clean.length >= 2 && jdLower.includes(clean);
    })
    .slice(0, 6);

  const highlightSkills =
    matchedKeywords.length >= 2
      ? matchedKeywords.slice(0, 4).join(", ")
      : "React, TypeScript, FastAPI, Node.js, and RAG architectures";

  const isAiFocused =
    /\b(ai|ml|rag|llm|agent|nlp|embedding|vector)\b/i.test(targetRole) ||
    /\b(rag|llm|embedding|vector|openai|mistral|langchain|agent)\b/i.test(
      jobDescription
    );

  const focusClause = isAiFocused
    ? "architecting production multi-tool RAG pipelines, LLM integrations, and 0-to-1 full-stack AI platforms"
    : "engineering 0-to-1 full-stack web applications, high-performance APIs, and AI-driven products";

  const summary = `Results-driven ${targetRole} with a B.Sc. in Computer System Engineering and 1+ years of experience ${focusClause}. Proven track record cutting backend latency by 40% and accelerating frontend rendering by 20-40% using ${highlightSkills}. Rapidly adapts to modern tools to ship scalable, secure, and user-focused software alongside cross-functional teams.`;

  return { summary, matchedKeywords };
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = tailorRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const { targetRole, jobDescription, technicalSkills } = parsed.data;
  const fallback = buildDeterministicSummary(
    targetRole,
    jobDescription,
    technicalSkills
  );

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || !jobDescription) {
    return NextResponse.json({
      summary: fallback.summary,
      matchedKeywords: fallback.matchedKeywords,
      source: "template",
    });
  }

  try {
    const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 220,
        messages: [
          {
            role: "system",
            content:
              "You write concise, truthful, ATS-friendly 3-to-4 sentence Professional Summaries for Ahmad Ilawa's 1-page software engineering resume. Only reference facts from his background: B.Sc. in Computer System Engineering (July 2024), 1+ years experience, Plantie (multi-tool RAG agent with Mistral embeddings, 40% faster backend, FastAPI, React, computer vision), CandySweet (e-commerce on Vercel, Cloudinary/Cloudflare 40% faster images, Supabase), Luxolis (0-to-1 in 1 month, React/TypeScript, AWS, 20% faster rendering, 15% fewer bugs), 360+ hours AI/Full-Stack training. Never invent metrics or employers. Return plain text only.",
          },
          {
            role: "user",
            content: `Target Role: ${targetRole}\nCandidate Skills: ${technicalSkills}\nJob Description:\n${jobDescription.slice(0, 2500)}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return NextResponse.json({
        summary: fallback.summary,
        matchedKeywords: fallback.matchedKeywords,
        source: "template",
      });
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const aiSummary = data.choices?.[0]?.message?.content?.trim();
    if (!aiSummary) {
      return NextResponse.json({
        summary: fallback.summary,
        matchedKeywords: fallback.matchedKeywords,
        source: "template",
      });
    }

    return NextResponse.json({
      summary: aiSummary,
      matchedKeywords: fallback.matchedKeywords,
      source: "ai",
    });
  } catch {
    return NextResponse.json({
      summary: fallback.summary,
      matchedKeywords: fallback.matchedKeywords,
      source: "template",
    });
  }
}
