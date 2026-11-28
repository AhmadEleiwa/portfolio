import type { ThemeTokens } from "@/lib/validation/schemas";

export interface ContrastCheckResult {
  id: string;
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
  minimumRequired: number;
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function channelLuminance(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

/**
 * Computes WCAG 2.1 relative luminance in the range [0, 1].
 */
export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

/**
 * Computes WCAG 2.1 contrast ratio in the range [1, 21].
 */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsWcagAA(ratio: number, isLargeText = false): boolean {
  return ratio >= (isLargeText ? 3.0 : 4.5);
}

export function checkThemeContrast(tokens: ThemeTokens): ContrastCheckResult[] {
  const pairs: Array<{
    id: string;
    label: string;
    foreground: string;
    background: string;
    minimumRequired: number;
  }> = [
    {
      id: "text-on-bg",
      label: "Primary text on Background",
      foreground: tokens.text,
      background: tokens.background,
      minimumRequired: 4.5,
    },
    {
      id: "text-on-surface",
      label: "Primary text on Surface",
      foreground: tokens.text,
      background: tokens.surface,
      minimumRequired: 4.5,
    },
    {
      id: "muted-on-bg",
      label: "Muted text on Background",
      foreground: tokens.muted,
      background: tokens.background,
      minimumRequired: 4.5,
    },
    {
      id: "muted-on-surface",
      label: "Muted text on Surface",
      foreground: tokens.muted,
      background: tokens.surface,
      minimumRequired: 4.5,
    },
    {
      id: "ai-on-surface",
      label: "Primary accent on Surface",
      foreground: tokens.accentAi,
      background: tokens.surface,
      minimumRequired: 4.5,
    },
    {
      id: "game-on-surface",
      label: "Secondary accent on Surface",
      foreground: tokens.accentGame,
      background: tokens.surface,
      minimumRequired: 4.5,
    },
    {
      id: "inverse-pair",
      label: "Inverse text on Inverse background",
      foreground: tokens.inverseText,
      background: tokens.inverseBg,
      minimumRequired: 4.5,
    },
  ];

  return pairs.map((pair) => {
    const ratio = Number(getContrastRatio(pair.foreground, pair.background).toFixed(2));
    return {
      ...pair,
      ratio,
      passesAA: ratio >= pair.minimumRequired,
      passesAAA: ratio >= 7.0,
    };
  });
}
