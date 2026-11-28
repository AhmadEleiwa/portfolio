import { describe, expect, it } from "vitest";
import { checkThemeContrast, getContrastRatio, meetsWcagAA } from "@/lib/theme/contrast";
import { INK_THEME, WARM_PAPER_THEME } from "@/lib/theme/defaults";

describe("contrast checker", () => {
  it("calculates exact black/white and identical color ratios", () => {
    expect(getContrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(getContrastRatio("#16181A", "#16181A")).toBeCloseTo(1, 2);
    expect(meetsWcagAA(4.5)).toBe(true);
    expect(meetsWcagAA(4.49)).toBe(false);
  });

  it("passes WCAG AA for all pairs in Warm Paper and Ink built-in themes", () => {
    const warmResults = checkThemeContrast(WARM_PAPER_THEME.tokens);
    expect(warmResults.every((r) => r.passesAA)).toBe(true);

    const inkResults = checkThemeContrast(INK_THEME.tokens);
    expect(inkResults.every((r) => r.passesAA)).toBe(true);
  });

  it("flags low-contrast theme tokens as failing WCAG AA", () => {
    const lowContrast = {
      ...WARM_PAPER_THEME.tokens,
      text: "#888888",
      background: "#999999",
    };
    const results = checkThemeContrast(lowContrast);
    const primaryPair = results.find((r) => r.id === "text-on-bg");
    expect(primaryPair).toBeDefined();
    expect(primaryPair?.passesAA).toBe(false);
  });
});
