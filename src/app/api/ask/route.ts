import { NextResponse } from "next/server";
import { z } from "zod";
import { answerPortfolioQuery } from "@/lib/ai/portfolio-rag";
import { getClientIp } from "@/lib/auth/login";
import { getPublicPortfolioState } from "@/lib/content/service";
import { getStorageAdapter } from "@/lib/storage";

const askSchema = z.object({
  query: z
    .string()
    .trim()
    .min(2, "Please enter at least 2 characters.")
    .max(1500, "Query must be 1500 characters or fewer."),
  mode: z.enum(["qa", "fit"]).default("qa"),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const adapter = getStorageAdapter();
  const rate = await adapter.checkRateLimit(`ask:${ip}`, 30, 300);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit reached. Try again in ${rate.resetSeconds}s.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.resetSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = askSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  try {
    const { content } = await getPublicPortfolioState();
    const result = await answerPortfolioQuery(
      content,
      parsed.data.query,
      parsed.data.mode
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to query portfolio context right now." },
      { status: 500 }
    );
  }
}
