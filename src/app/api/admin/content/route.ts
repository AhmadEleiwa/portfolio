import { NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/auth/login";
import { requireAdminSession, UnauthorizedError } from "@/lib/auth/session";
import {
  discardDraftContent,
  publishPortfolioContent,
  saveDraftContent,
} from "@/lib/content/mutations";
import { getAdminStoreData } from "@/lib/content/service";
import { portfolioContentSchema } from "@/lib/validation/schemas";
import { z } from "zod";

const contentMutationSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("draft"),
    content: portfolioContentSchema,
  }),
  z.object({
    mode: z.literal("publish"),
    content: portfolioContentSchema,
  }),
  z.object({
    mode: z.literal("discard"),
  }),
]);

export async function GET() {
  try {
    await requireAdminSession();
    const store = await getAdminStoreData();
    return NextResponse.json({ store });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load content" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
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

  const parsed = contentMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    if (parsed.data.mode === "discard") {
      const store = await discardDraftContent();
      return NextResponse.json({ store });
    }
    if (parsed.data.mode === "draft") {
      const store = await saveDraftContent(parsed.data.content);
      return NextResponse.json({ store });
    }
    const store = await publishPortfolioContent(parsed.data.content);
    return NextResponse.json({ store });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save portfolio content";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
