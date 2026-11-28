import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "./cookies";

export interface AdminSessionPayload {
  email: string;
  role: "admin";
  iat: number;
  exp: number;
}

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export function getAuthSecretBytes(secretOverride?: string): Uint8Array {
  const secret = (secretOverride ?? process.env.AUTH_SECRET ?? "").trim();
  if (secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  email: string,
  options?: { expiresIn?: string | number; secret?: string }
): Promise<string> {
  const key = getAuthSecretBytes(options?.secret);
  const expiresIn = options?.expiresIn ?? "7d";

  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(key);
}

export async function verifySessionToken(
  token: string,
  secretOverride?: string
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  try {
    const key = getAuthSecretBytes(secretOverride);
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.email !== "string" ||
      payload.role !== "admin" ||
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }
    return {
      email: payload.email,
      role: "admin",
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new UnauthorizedError("Authentication required.");
  }
  return session;
}
