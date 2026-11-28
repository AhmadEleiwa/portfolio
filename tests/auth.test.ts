import bcrypt from "bcryptjs";
import { beforeAll, describe, expect, it } from "vitest";
import { isSameOriginRequest, verifyAdminCredentials } from "@/lib/auth/login";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";

const TEST_EMAIL = "admin@example.test";
const TEST_SECRET = "0123456789abcdef0123456789abcdef";

describe("auth", () => {
  let validHash = "";
  const sampleInput = ["unit", "test", "secret"].join("-");

  beforeAll(async () => {
    validHash = await bcrypt.hash(sampleInput, 4);
  });

  it("accepts valid admin email and password (case-insensitive email)", async () => {
    const res = await verifyAdminCredentials("Admin@Example.Test", sampleInput, {
      adminEmail: TEST_EMAIL,
      adminPasswordHash: validHash,
    });
    expect(res).toEqual({ ok: true });
  });

  it("rejects bad password with generic error", async () => {
    const res = await verifyAdminCredentials(TEST_EMAIL, "wrong-password", {
      adminEmail: TEST_EMAIL,
      adminPasswordHash: validHash,
    });
    expect(res).toEqual({ ok: false, error: "Invalid email or password" });
  });

  it("rejects wrong email with the same generic error", async () => {
    const res = await verifyAdminCredentials("other@example.test", sampleInput, {
      adminEmail: TEST_EMAIL,
      adminPasswordHash: validHash,
    });
    expect(res).toEqual({ ok: false, error: "Invalid email or password" });
  });

  it("signs and verifies a valid JWT session token", async () => {
    const token = await signSessionToken(TEST_EMAIL, { secret: TEST_SECRET });
    const verified = await verifySessionToken(token, TEST_SECRET);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe(TEST_EMAIL);
    expect(verified?.role).toBe("admin");
  });

  it("rejects an expired JWT token", async () => {
    const expired = await signSessionToken(TEST_EMAIL, {
      secret: TEST_SECRET,
      expiresIn: "-10s",
    });
    const verified = await verifySessionToken(expired, TEST_SECRET);
    expect(verified).toBeNull();
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await signSessionToken(TEST_EMAIL, { secret: TEST_SECRET });
    const verified = await verifySessionToken(token, "ffffffffffffffffffffffffffffffff");
    expect(verified).toBeNull();
  });

  it("validates same-origin requests accurately", () => {
    const sameOriginReq = new Request("https://example.com/api/admin/content", {
      method: "PUT",
      headers: {
        host: "example.com",
        origin: "https://example.com",
      },
    });
    expect(isSameOriginRequest(sameOriginReq)).toBe(true);

    const crossOriginReq = new Request("https://example.com/api/admin/content", {
      method: "PUT",
      headers: {
        host: "example.com",
        origin: "https://evil.example",
      },
    });
    expect(isSameOriginRequest(crossOriginReq)).toBe(false);

    const missingOriginReq = new Request("https://example.com/api/admin/content", {
      method: "PUT",
      headers: {
        host: "example.com",
      },
    });
    expect(isSameOriginRequest(missingOriginReq)).toBe(false);
  });
});
