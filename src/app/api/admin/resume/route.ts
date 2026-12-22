import { NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/auth/login";
import { requireAdminSession } from "@/lib/auth/session";
import { updateResumeConfig } from "@/lib/content/mutations";
import { resumeConfigSchema } from "@/lib/validation/schemas";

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

  const parsed = resumeConfigSchema.safeParse(body);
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

  const updated = await updateResumeConfig(parsed.data);
  return NextResponse.json({
    ok: true,
    updatedAt: updated.updatedAt,
    resume: updated.resume,
  });
}
