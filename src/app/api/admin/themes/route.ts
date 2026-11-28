import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginRequest } from "@/lib/auth/login";
import { requireAdminSession } from "@/lib/auth/session";
import { updateThemesAndActive } from "@/lib/content/mutations";
import { getAdminStoreData } from "@/lib/content/service";
import { themeSchema } from "@/lib/validation/schemas";

const themesMutationSchema = z.object({
  themes: z.array(themeSchema).min(1),
  activeThemeId: z.string().trim().min(1),
});

export async function GET() {
  try {
    await requireAdminSession();
    const store = await getAdminStoreData();
    return NextResponse.json({
      themes: store.themes,
      activeThemeId: store.activeThemeId,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  const parsed = themesMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid theme data",
      },
      { status: 400 }
    );
  }

  if (!parsed.data.themes.some((t) => t.id === parsed.data.activeThemeId)) {
    return NextResponse.json(
      { error: "Active theme ID must match one of the saved themes." },
      { status: 400 }
    );
  }

  try {
    const store = await updateThemesAndActive(
      parsed.data.themes,
      parsed.data.activeThemeId
    );
    return NextResponse.json({
      themes: store.themes,
      activeThemeId: store.activeThemeId,
      updatedAt: store.updatedAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save themes";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
