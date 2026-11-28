"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getBuiltInThemeDefault, WARM_PAPER_THEME } from "@/lib/theme/defaults";
import {
  themeSchema,
  type HeadingFont,
  type SiteConfig,
  type ThemeDefinition,
  type ThemeTokens,
} from "@/lib/validation/schemas";
import { AdminNav } from "./AdminNav";
import { ThemePreview } from "./ThemePreview";

interface ThemeManagerProps {
  initialThemes: ThemeDefinition[];
  initialActiveThemeId: string;
  site: SiteConfig;
  adminEmail: string;
}

const TOKEN_FIELDS: Array<{ key: keyof ThemeTokens; label: string }> = [
  { key: "background", label: "Background" },
  { key: "surface", label: "Surface" },
  { key: "text", label: "Text" },
  { key: "muted", label: "Muted" },
  { key: "border", label: "Border" },
  { key: "accentAi", label: "Accent Primary (AI)" },
  { key: "accentGame", label: "Accent Secondary" },
  { key: "inverseBg", label: "Inverse background" },
  { key: "inverseText", label: "Inverse text" },
];

function slugifyThemeId(name: string, existingIds: Set<string>): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "custom-theme";

  let candidate = base;
  let suffix = 2;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function ThemeManager({
  initialThemes,
  initialActiveThemeId,
  site,
  adminEmail,
}: ThemeManagerProps) {
  const router = useRouter();
  const [themes, setThemes] = useState<ThemeDefinition[]>(initialThemes);
  const [activeThemeId, setActiveThemeId] = useState(initialActiveThemeId);
  const [selectedThemeId, setSelectedThemeId] = useState(initialActiveThemeId);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const selectedTheme =
    themes.find((t) => t.id === selectedThemeId) ?? themes[0] ?? WARM_PAPER_THEME;

  function updateSelectedTheme(updater: (prev: ThemeDefinition) => ThemeDefinition) {
    setThemes((prev) => prev.map((t) => (t.id === selectedTheme.id ? updater(t) : t)));
  }

  function updateToken(key: keyof ThemeTokens, value: string) {
    updateSelectedTheme((prev) => ({
      ...prev,
      tokens: { ...prev.tokens, [key]: value },
    }));
  }

  function createTheme(fromTheme?: ThemeDefinition) {
    const existingIds = new Set(themes.map((t) => t.id));
    const baseName = fromTheme ? `${fromTheme.name} Copy` : "Custom Theme";
    const id = slugifyThemeId(baseName, existingIds);
    const created: ThemeDefinition = {
      id,
      name: baseName,
      builtIn: false,
      isDark: fromTheme?.isDark ?? false,
      pairedThemeId: null,
      headingFont: fromTheme?.headingFont ?? "space-grotesk",
      tokens: structuredClone(fromTheme?.tokens ?? WARM_PAPER_THEME.tokens),
    };
    setThemes((prev) => [...prev, created]);
    setSelectedThemeId(id);
    setStatusMessage(`Created "${baseName}". Save to persist changes.`);
  }

  function deleteTheme(id: string) {
    if (themes.length <= 1 || id === activeThemeId) return;
    const remaining = themes
      .filter((t) => t.id !== id)
      .map((t) => (t.pairedThemeId === id ? { ...t, pairedThemeId: null } : t));
    setThemes(remaining);
    if (selectedThemeId === id) {
      setSelectedThemeId(activeThemeId);
    }
    setStatusMessage("Theme removed from draft. Save to persist changes.");
  }

  function resetBuiltIn(id: string) {
    const defaults = getBuiltInThemeDefault(id);
    if (!defaults) return;
    setThemes((prev) => prev.map((t) => (t.id === id ? defaults : t)));
    setStatusMessage(`Reset "${defaults.name}" to default tokens.`);
  }

  async function saveThemes(nextActiveId = activeThemeId) {
    setStatusMessage(null);
    for (const theme of themes) {
      const parsed = themeSchema.safeParse(theme);
      if (!parsed.success) {
        setStatusMessage(
          `Theme "${theme.name}": ${parsed.error.issues[0]?.message ?? "Invalid values"}`
        );
        return;
      }
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/themes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themes,
          activeThemeId: nextActiveId,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        themes?: ThemeDefinition[];
        activeThemeId?: string;
        error?: string;
      };
      if (!response.ok || !payload.themes) {
        setStatusMessage(payload.error ?? "Failed to save themes.");
        return;
      }
      setThemes(payload.themes);
      if (payload.activeThemeId) setActiveThemeId(payload.activeThemeId);
      setStatusMessage("Themes saved and published.");
      router.refresh();
    } catch {
      setStatusMessage("Network error while saving themes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <AdminNav email={adminEmail} />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div>
            <h1 className="font-heading text-2xl font-medium text-[var(--text)]">
              Theme Manager
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Active public theme:{" "}
              <span className="font-mono text-[var(--text)]">
                {themes.find((t) => t.id === activeThemeId)?.name ?? activeThemeId}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => createTheme()}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--text)] hover:border-[var(--text)]"
            >
              + New blank
            </button>
            <button
              type="button"
              onClick={() => createTheme(selectedTheme)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--text)] hover:border-[var(--text)]"
            >
              Duplicate
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveThemes(activeThemeId)}
              className="rounded-xl bg-[var(--inverse-bg)] px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--inverse-text)] hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save & publish"}
            </button>
          </div>
        </div>

        {statusMessage ? (
          <p
            role="status"
            className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)]"
          >
            {statusMessage}
          </p>
        ) : null}

        <div className="mb-6 flex flex-wrap gap-2">
          {themes.map((theme) => {
            const isSelected = theme.id === selectedTheme.id;
            const isActive = theme.id === activeThemeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedThemeId(theme.id)}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs ${
                  isSelected
                    ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--text)]"
                }`}
              >
                <span className="font-medium">{theme.name}</span>
                {isActive ? (
                  <span className="font-mono text-[10px] uppercase opacity-75">
                    Active
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-lg font-medium text-[var(--text)]">
                  Editing: {selectedTheme.name}
                </h2>
                <p className="font-mono text-xs text-[var(--muted)]">
                  {selectedTheme.builtIn ? "Built-in theme" : "Custom theme"} · ID:{" "}
                  {selectedTheme.id}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedTheme.id !== activeThemeId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveThemeId(selectedTheme.id);
                      void saveThemes(selectedTheme.id);
                    }}
                    className="rounded-xl bg-[var(--inverse-bg)] px-3 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)]"
                  >
                    Set active
                  </button>
                ) : null}

                {selectedTheme.builtIn ? (
                  <button
                    type="button"
                    onClick={() => resetBuiltIn(selectedTheme.id)}
                    className="rounded-xl border border-[var(--border)] px-3 py-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    Reset to default
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={themes.length <= 1 || selectedTheme.id === activeThemeId}
                    onClick={() => deleteTheme(selectedTheme.id)}
                    className="rounded-xl border border-[var(--border)] px-3 py-1.5 font-mono text-xs text-[var(--accent-game)] disabled:opacity-35"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Theme name
                </label>
                <input
                  type="text"
                  value={selectedTheme.name}
                  onChange={(e) =>
                    updateSelectedTheme((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Heading font
                </label>
                <select
                  value={selectedTheme.headingFont}
                  onChange={(e) =>
                    updateSelectedTheme((prev) => ({
                      ...prev,
                      headingFont: e.target.value as HeadingFont,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                >
                  <option value="space-grotesk">Space Grotesk</option>
                  <option value="inter">Inter</option>
                  <option value="jetbrains-mono">JetBrains Mono</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Paired light/dark variant
                </label>
                <select
                  value={selectedTheme.pairedThemeId ?? ""}
                  onChange={(e) =>
                    updateSelectedTheme((prev) => ({
                      ...prev,
                      pairedThemeId: e.target.value || null,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                >
                  <option value="">None (no visitor toggle)</option>
                  {themes
                    .filter((t) => t.id !== selectedTheme.id)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 self-end pb-2 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={selectedTheme.isDark}
                  onChange={(e) =>
                    updateSelectedTheme((prev) => ({
                      ...prev,
                      isDark: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[var(--text)]"
                />
                <span>Dark palette (visitor toggle label)</span>
              </label>
            </div>

            <div className="space-y-3 border-t border-[var(--border)] pt-5">
              <span className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
                Color tokens
              </span>

              <div className="grid gap-3 sm:grid-cols-2">
                {TOKEN_FIELDS.map(({ key, label }) => {
                  const val = selectedTheme.tokens[key];
                  const isValidHex = /^#[0-9A-Fa-f]{6}$/.test(val);
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                    >
                      <span className="text-xs font-medium text-[var(--text)]">
                        {label}
                      </span>

                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label={`${label} color picker`}
                          value={isValidHex ? val : "#000000"}
                          onChange={(e) => updateToken(key, e.target.value)}
                          className="h-7 w-7 cursor-pointer rounded border border-[var(--border)] bg-transparent p-0"
                        />
                        <input
                          type="text"
                          aria-label={`${label} hex value`}
                          value={val}
                          onChange={(e) => updateToken(key, e.target.value)}
                          className="w-20 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-xs text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <ThemePreview theme={selectedTheme} site={site} />
        </div>
      </div>
    </div>
  );
}
