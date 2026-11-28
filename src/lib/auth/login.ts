import { createHash, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

const GENERIC_LOGIN_ERROR = "Invalid email or password";
// Pre-computed structural bcrypt hash (cost 12) used solely to equalize timing when env is missing or email mismatches.
const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEe.9S0d9B4L4m3c9j0qR4Q7a6bW5eU8G2i";

function constantTimeEmailMatch(provided: string, expected: string): boolean {
  const a = createHash("sha256").update(provided.trim().toLowerCase()).digest();
  const b = createHash("sha256").update(expected.trim().toLowerCase()).digest();
  return timingSafeEqual(a, b);
}

export interface CredentialEnv {
  adminEmail?: string;
  adminPasswordHash?: string;
}

export async function verifyAdminCredentials(
  email: string,
  password: string,
  envOverride?: CredentialEnv
): Promise<{ ok: true } | { ok: false; error: string }> {
  const expectedEmail = (envOverride?.adminEmail ?? process.env.ADMIN_EMAIL ?? "").trim();
  const expectedHash = (
    envOverride?.adminPasswordHash ??
    process.env.ADMIN_PASSWORD_HASH ??
    ""
  ).trim();

  if (!expectedEmail || !expectedHash) {
    // Still execute bcrypt.compare to maintain consistent timing.
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    return { ok: false, error: GENERIC_LOGIN_ERROR };
  }

  const emailMatches = constantTimeEmailMatch(email, expectedEmail);
  const hashToCheck = emailMatches ? expectedHash : DUMMY_BCRYPT_HASH;
  let passwordMatches = false;

  try {
    passwordMatches = await bcrypt.compare(password, hashToCheck);
  } catch {
    passwordMatches = false;
  }

  if (!emailMatches || !passwordMatches) {
    return { ok: false, error: GENERIC_LOGIN_ERROR };
  }

  return { ok: true };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");

  if (!host) return false;

  const candidate = origin || referer;
  if (!candidate) {
    // Allow non-browser test clients only when neither Origin nor Referer is sent?
    // For browser CSRF safety on cookie-auth endpoints, require Origin or Referer.
    return false;
  }

  try {
    const parsed = new URL(candidate);
    return parsed.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
