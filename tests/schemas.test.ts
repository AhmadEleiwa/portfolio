import { describe, expect, it } from "vitest";
import { createSeedStore } from "@/lib/content/seed";
import { getVisibleSections } from "@/lib/content/service";
import {
  hexColorSchema,
  portfolioContentSchema,
  storeDataSchema,
  themeSchema,
} from "@/lib/validation/schemas";

describe("zod schemas and seed content", () => {
  it("validates the seed store cleanly", () => {
    const seed = createSeedStore();
    const parsed = storeDataSchema.safeParse(seed);
    expect(parsed.success).toBe(true);
    expect(seed.content.contact.showPhone).toBe(false);
    expect(seed.content.contact.phone).toBe("");
  });

  it("focuses seed projects and taglines on AI and Full-Stack engineering", () => {
    const seed = createSeedStore();
    expect(seed.content.site.taglines).toEqual(["AI Engineer", "Full-Stack Developer"]);
    expect(seed.content.projects.every((p) => p.tag === "ai" || p.tag === "web")).toBe(
      true
    );
  });

  it("hides empty sections automatically in getVisibleSections", () => {
    const seed = createSeedStore();
    const contentNoCourses = {
      ...seed.content,
      courses: seed.content.courses.map((c) => ({ ...c, visible: false })),
    };
    const visible = getVisibleSections(contentNoCourses);
    expect(visible.some((s) => s.id === "courses")).toBe(false);
    expect(visible.some((s) => s.id === "projects")).toBe(true);
  });

  it("rejects invalid hex colors and invalid project URLs", () => {
    expect(hexColorSchema.safeParse("#0F7B5F").success).toBe(true);
    expect(hexColorSchema.safeParse("red").success).toBe(false);
    expect(hexColorSchema.safeParse("#FFF").success).toBe(false);

    const seed = createSeedStore();
    const badContent = structuredClone(seed.content);
    badContent.projects[0].link = "javascript:alert(1)";
    expect(portfolioContentSchema.safeParse(badContent).success).toBe(false);
  });

  it("validates theme schema and rejects invalid IDs", () => {
    const seed = createSeedStore();
    const validTheme = seed.themes[0];
    expect(themeSchema.safeParse(validTheme).success).toBe(true);

    const invalidTheme = { ...validTheme, id: "Warm Paper!" };
    expect(themeSchema.safeParse(invalidTheme).success).toBe(false);
  });
});
