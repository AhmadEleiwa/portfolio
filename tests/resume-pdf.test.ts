import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { createSeedStore } from "@/lib/content/seed";
import { createDefaultResume } from "@/lib/resume/defaults";
import { generateResumePdfBytes } from "@/lib/resume/pdf";

describe("resume PDF generator", () => {
  it("generates a crisp 1-page vector PDF with clickable link annotations", async () => {
    const seed = createSeedStore();
    const resume = createDefaultResume(seed.content);

    const bytes = await generateResumePdfBytes(resume);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");

    const parsed = await PDFDocument.load(bytes);
    expect(parsed.getPageCount()).toBe(1);

    const page = parsed.getPage(0);
    const annots = page.node.Annots();
    // Email + LinkedIn + GitHub = 3 clickable link annotations
    expect(annots?.size()).toBe(3);
  });
});
