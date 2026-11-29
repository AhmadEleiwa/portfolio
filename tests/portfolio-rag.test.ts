import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  answerPortfolioQuery,
  buildPortfolioChunks,
  retrieveRelevantChunks,
} from "@/lib/ai/portfolio-rag";
import { createSeedStore } from "@/lib/content/seed";
import * as storageModule from "@/lib/storage";
import { createLocalStorageAdapter } from "@/lib/storage/local";

vi.mock("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: () => {},
  revalidateTag: () => {},
  revalidatePath: () => {},
}));

import { POST as postAsk } from "@/app/api/ask/route";

describe("grounded portfolio RAG engine", () => {
  it("indexes only visible portfolio items and retrieves Plantie for RAG queries", async () => {
    const seed = createSeedStore();
    const content = structuredClone(seed.content);
    content.projects[2].visible = false;

    const chunks = buildPortfolioChunks(content);
    expect(chunks.some((c) => c.id === "project-candysweet")).toBe(false);
    expect(chunks.some((c) => c.id === "project-plantie")).toBe(true);

    const { results } = retrieveRelevantChunks(
      "What RAG and Mistral retrieval systems did Ahmad build?",
      chunks
    );
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].chunk.id).toBe("project-plantie");
  });

  it("analyzes job-fit alignment and reports unlisted requirements transparently", async () => {
    const seed = createSeedStore();
    const result = await answerPortfolioQuery(
      seed.content,
      "Seeking AI Engineer with Python, FastAPI, RAG, TypeScript, React, Kubernetes",
      "fit"
    );

    expect(result.fitBreakdown).toBeDefined();
    expect(result.fitBreakdown?.matchedSkills).toContain("python");
    expect(result.fitBreakdown?.matchedSkills).toContain("rag");
    expect(result.fitBreakdown?.matchedSkills).toContain("react");
    expect(result.fitBreakdown?.unlistedKeywords).toContain("kubernetes");
    expect(result.trace.groundingPolicy).toBe("strict-corpus-only");
    expect(result.citations.length).toBeGreaterThan(0);
  });
});

describe("POST /api/ask route handler", () => {
  let tempDir = "";

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "portfolio-ask-"));
    const adapter = createLocalStorageAdapter({
      storeFilePath: path.join(tempDir, "store.json"),
      uploadsDir: path.join(tempDir, "uploads"),
    });
    vi.spyOn(storageModule, "getStorageAdapter").mockReturnValue(adapter);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it("returns grounded answer with citations and rejects short queries", async () => {
    const badReq = new Request("http://localhost:3000/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "a", mode: "qa" }),
    });
    const badRes = await postAsk(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request("http://localhost:3000/api/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.10",
      },
      body: JSON.stringify({
        query: "Tell me about Ahmad's 0-to-1 React launch experience",
        mode: "qa",
      }),
    });
    const goodRes = await postAsk(goodReq);
    expect(goodRes.status).toBe(200);
    const payload = (await goodRes.json()) as {
      answer: string;
      citations: Array<{ title: string }>;
      trace: { engine: string };
    };
    expect(payload.answer.length).toBeGreaterThan(10);
    expect(payload.citations.length).toBeGreaterThan(0);
    expect(payload.trace.engine).toBe("bm25-rag");
  });
});
