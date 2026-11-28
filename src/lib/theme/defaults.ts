import type { ThemeDefinition } from "@/lib/validation/schemas";

export const WARM_PAPER_THEME: ThemeDefinition = {
  id: "warm-paper",
  name: "Warm Paper",
  builtIn: true,
  isDark: false,
  pairedThemeId: "ink",
  headingFont: "space-grotesk",
  tokens: {
    background: "#F6F5F1",
    surface: "#FBFAF7",
    text: "#16181A",
    muted: "#5B5F63",
    border: "#DAD8D0",
    accentAi: "#0F7B5F",
    accentGame: "#B4440E",
    inverseBg: "#16181A",
    inverseText: "#F6F5F1",
  },
};

export const INK_THEME: ThemeDefinition = {
  id: "ink",
  name: "Ink",
  builtIn: true,
  isDark: true,
  pairedThemeId: "warm-paper",
  headingFont: "space-grotesk",
  tokens: {
    background: "#111315",
    surface: "#1A1D20",
    text: "#F3F2EE",
    muted: "#A6AAB0",
    border: "#2E3338",
    accentAi: "#2FB88A",
    accentGame: "#F07B42",
    inverseBg: "#F6F5F1",
    inverseText: "#16181A",
  },
};

export const DEFAULT_THEMES: ThemeDefinition[] = [WARM_PAPER_THEME, INK_THEME];

export function getBuiltInThemeDefault(id: string): ThemeDefinition | undefined {
  const match = DEFAULT_THEMES.find((theme) => theme.id === id);
  return match ? structuredClone(match) : undefined;
}
