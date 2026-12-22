import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import bcrypt from "bcryptjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE_NAME } from "@/lib/auth/cookies";
import { signSessionToken } from "@/lib/auth/session";
import { createSeedStore } from "@/lib/content/seed";
import * as storageModule from "@/lib/storage";
import { createLocalStorageAdapter } from "@/lib/storage/local";

const mockCookies = new Map<string, string>();
const revalidatedTags: string[] = [];
const revalidatedPaths: string[] = [];

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = mockCookies.get(name);
      return value ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      if (!value) mockCookies.delete(name);
      else mockCookies.set(name, value);
    },
  }),
}));

vi.mock("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: () => {},
  revalidateTag: (tag: string) => {
    revalidatedTags.push(tag);
  },
  revalidatePath: (p: string) => {
    revalidatedPaths.push(p);
  },
}));

import { PUT as putContent } from "@/app/api/admin/content/route";
import { PUT as putResume } from "@/app/api/admin/resume/route";
import { POST as postTailorResume } from "@/app/api/admin/resume/tailor/route";
import { PUT as putThemes } from "@/app/api/admin/themes/route";
import { POST as postUpload } from "@/app/api/admin/upload/route";
import { createDefaultResume } from "@/lib/resume/defaults";

describe("admin mutation route handlers", () => {
  let tempDir = "";
  const testSecret = "vitest_api_routes_secret_at_least_32_characters_long";
  const testEmail = "admin@example.test";

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "portfolio-api-"));
    mockCookies.clear();
    revalidatedTags.length = 0;
    revalidatedPaths.length = 0;

    vi.stubEnv("AUTH_SECRET", testSecret);
    vi.stubEnv("ADMIN_EMAIL", testEmail);
    const hash = await bcrypt.hash("test-password-123", 4);
    vi.stubEnv("ADMIN_PASSWORD_HASH", hash);

    const adapter = createLocalStorageAdapter({
      storeFilePath: path.join(tempDir, "store.json"),
      uploadsDir: path.join(tempDir, "uploads"),
    });
    vi.spyOn(storageModule, "getStorageAdapter").mockReturnValue(adapter);

    const token = await signSessionToken(testEmail, { secret: testSecret });
    mockCookies.set(SESSION_COOKIE_NAME, token);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it("saves drafts, publishes content, and triggers revalidation", async () => {
    const seed = createSeedStore();
    const updated = structuredClone(seed.content);
    updated.site.name = "Ahmad Ilawa Test";

    const draftReq = new Request("http://localhost:3000/api/admin/content", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({ mode: "draft", content: updated }),
    });
    const draftRes = await putContent(draftReq);
    expect(draftRes.status).toBe(200);
    expect(revalidatedPaths).toHaveLength(0);

    const publishReq = new Request("http://localhost:3000/api/admin/content", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({ mode: "publish", content: updated }),
    });
    const publishRes = await putContent(publishReq);
    expect(publishRes.status).toBe(200);
    expect(revalidatedTags).toContain("portfolio");
    expect(revalidatedPaths).toContain("/");
    expect(revalidatedPaths).toContain("/sitemap.xml");
  });

  it("updates active theme and triggers revalidation", async () => {
    const seed = createSeedStore();
    const req = new Request("http://localhost:3000/api/admin/themes", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({ themes: seed.themes, activeThemeId: "ink" }),
    });

    const res = await putThemes(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { activeThemeId: string };
    expect(data.activeThemeId).toBe("ink");
    expect(revalidatedTags).toContain("portfolio");
  });

  it("validates image magic bytes and uploads valid PNGs", async () => {
    const badForm = new FormData();
    badForm.append(
      "file",
      new File([new TextEncoder().encode("not-an-image-bytes")], "spoof.png", {
        type: "image/png",
      })
    );
    const badReq = new Request("http://localhost:3000/api/admin/upload", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: badForm,
    });
    const badRes = await postUpload(badReq);
    expect(badRes.status).toBe(400);

    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const goodForm = new FormData();
    goodForm.append("file", new File([pngBytes], "portrait.png", { type: "image/png" }));
    const goodReq = new Request("http://localhost:3000/api/admin/upload", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: goodForm,
    });
    const goodRes = await postUpload(goodReq);
    expect(goodRes.status).toBe(200);
    const payload = (await goodRes.json()) as { url: string };
    expect(payload.url.startsWith("/uploads/")).toBe(true);
  });

  it("validates PDF magic bytes, enforces kind, and uploads valid PDFs", async () => {
    const spoofForm = new FormData();
    spoofForm.append("kind", "pdf");
    spoofForm.append(
      "file",
      new File([new TextEncoder().encode("not-a-pdf-file")], "spoof.pdf", {
        type: "application/pdf",
      })
    );
    const spoofReq = new Request("http://localhost:3000/api/admin/upload", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: spoofForm,
    });
    const spoofRes = await postUpload(spoofReq);
    expect(spoofRes.status).toBe(400);

    const pdfBytes = new TextEncoder().encode("%PDF-1.7\n%EOF\n");
    const wrongKindForm = new FormData();
    wrongKindForm.append("kind", "image");
    wrongKindForm.append(
      "file",
      new File([pdfBytes], "cert.pdf", { type: "application/pdf" })
    );
    const wrongKindReq = new Request("http://localhost:3000/api/admin/upload", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: wrongKindForm,
    });
    const wrongKindRes = await postUpload(wrongKindReq);
    expect(wrongKindRes.status).toBe(400);

    const goodForm = new FormData();
    goodForm.append("kind", "pdf");
    goodForm.append(
      "file",
      new File([pdfBytes], "certificate.pdf", { type: "application/pdf" })
    );
    const goodReq = new Request("http://localhost:3000/api/admin/upload", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: goodForm,
    });
    const goodRes = await postUpload(goodReq);
    expect(goodRes.status).toBe(200);
    const payload = (await goodRes.json()) as { url: string };
    expect(payload.url.startsWith("/uploads/")).toBe(true);
    expect(payload.url.endsWith(".pdf")).toBe(true);
  });

  it("saves resume config and tailors summary for a target job", async () => {
    const seed = createSeedStore();
    const resume = createDefaultResume(seed.content);
    resume.targetRole = "AI Engineer";
    resume.summary = "Custom AI Engineer summary for testing.";

    const saveReq = new Request("http://localhost:3000/api/admin/resume", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify(resume),
    });
    const saveRes = await putResume(saveReq);
    expect(saveRes.status).toBe(200);
    const saved = (await saveRes.json()) as { ok: boolean; resume: typeof resume };
    expect(saved.ok).toBe(true);
    expect(saved.resume.targetRole).toBe("AI Engineer");

    const tailorReq = new Request("http://localhost:3000/api/admin/resume/tailor", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({
        targetRole: "AI Engineer",
        jobDescription: "Looking for React, TypeScript, FastAPI, and RAG experience.",
        technicalSkills: resume.technicalSkills,
      }),
    });
    const tailorRes = await postTailorResume(tailorReq);
    expect(tailorRes.status).toBe(200);
    const tailored = (await tailorRes.json()) as {
      summary: string;
      matchedKeywords: string[];
    };
    expect(tailored.summary).toContain("AI Engineer");
    expect(tailored.matchedKeywords).toContain("React");
    expect(tailored.matchedKeywords).toContain("FastAPI");
  });
});
