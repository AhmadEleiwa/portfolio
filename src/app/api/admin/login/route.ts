import { NextResponse } from "next/server";
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/cookies";
import {
  getClientIp,
  isSameOriginRequest,
  verifyAdminCredentials,
} from "@/lib/auth/login";
import { signSessionToken } from "@/lib/auth/session";
import { getStorageAdapter } from "@/lib/storage";
import { loginInputSchema } from "@/lib/validation/schemas";

const LOGIN_RATE_LIMIT = 5;
const LOGIN_WINDOW_SECONDS = 15 * 60;

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const adapter = getStorageAdapter();
  const rate = await adapter.checkRateLimit(
    `login:${ip}`,
    LOGIN_RATE_LIMIT,
    LOGIN_WINDOW_SECONDS
  );

  if (!rate.allowed) {
    const minutes = Math.max(1, Math.ceil(rate.resetSeconds / 60));
    return NextResponse.json(
      {
        error: `Too many login attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.resetSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = loginInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid email or password" },
      { status: 400 }
    );
  }

  const result = await verifyAdminCredentials(
    parsed.data.email,
    parsed.data.password
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  try {
    const token = await signSessionToken(parsed.data.email.trim().toLowerCase());
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: "Server authentication is not configured." },
      { status: 500 }
    );
  }
}
