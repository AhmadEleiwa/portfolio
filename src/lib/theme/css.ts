import type { CSSProperties } from "react";
import type { HeadingFont, ThemeDefinition, ThemeTokens } from "@/lib/validation/schemas";

export const HEADING_FONT_CSS_VAR: Record<HeadingFont, string> = {
  "space-grotesk": "var(--font-space-grotesk), ui-sans-serif, system-ui, sans-serif",
  inter: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
  "jetbrains-mono": "var(--font-jetbrains-mono), ui-monospace, monospace",
};

export function tokensToCssVars(
  tokens: ThemeTokens,
  headingFont: HeadingFont = "space-grotesk"
): Record<string, string> {
  return {
    "--bg": tokens.background,
    "--surface": tokens.surface,
    "--text": tokens.text,
    "--muted": tokens.muted,
    "--border": tokens.border,
    "--accent-ai": tokens.accentAi,
    "--accent-game": tokens.accentGame,
    "--inverse-bg": tokens.inverseBg,
    "--inverse-text": tokens.inverseText,
    "--font-heading": HEADING_FONT_CSS_VAR[headingFont],
  };
}

export function themeToStyleObject(theme: ThemeDefinition): CSSProperties {
  return tokensToCssVars(theme.tokens, theme.headingFont) as CSSProperties;
}

export function buildThemeCssText(
  activeTheme: ThemeDefinition,
  pairedTheme?: ThemeDefinition | null
): string {
  const vars = tokensToCssVars(activeTheme.tokens, activeTheme.headingFont);
  const declarations = Object.entries(vars)
    .map(([key, value]) => `${key}: ${value};`)
    .join(" ");
  let css = `:root { ${declarations} }`;

  if (pairedTheme) {
    const pairedVars = tokensToCssVars(pairedTheme.tokens, pairedTheme.headingFont);
    const pairedDeclarations = Object.entries(pairedVars)
      .map(([key, value]) => `${key}: ${value};`)
      .join(" ");
    css += ` html[data-visitor-theme="paired"] { ${pairedDeclarations} }`;
  }

  return css;
}
