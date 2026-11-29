"use client";

import { useState } from "react";
import type { AboutConfig, SiteConfig } from "@/lib/validation/schemas";
import { ImageUploadField } from "../ImageUploadField";
import { moveItem } from "../listHelpers";

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-[var(--accent-game)]">{message}</p>;
}

interface SiteEditorProps {
  site: SiteConfig;
  onChange: (next: SiteConfig) => void;
  errors: Record<string, string>;
}

export function SiteEditor({ site, onChange, errors }: SiteEditorProps) {
  return (
    <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div>
        <h2 className="font-heading text-xl font-medium text-[var(--text)]">
          Site & Hero
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Identity, hero photo, and role taglines shown on first load.
        </p>
      </div>

      <div className="grid gap-5">
        <div>
          <label
            htmlFor="site-name"
            className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
          >
            Name
          </label>
          <input
            id="site-name"
            type="text"
            value={site.name}
            onChange={(e) => onChange({ ...site, name: e.target.value })}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
          />
          <FieldError message={errors["site.name"]} />
        </div>

        <div>
          <label
            htmlFor="site-headline"
            className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
          >
            Headline
          </label>
          <input
            id="site-headline"
            type="text"
            value={site.headline}
            onChange={(e) => onChange({ ...site, headline: e.target.value })}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
          />
          <FieldError message={errors["site.headline"]} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="site-availability"
              className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
            >
              Availability badge (optional)
            </label>
            <input
              id="site-availability"
              type="text"
              value={site.availability}
              placeholder="Open to AI Engineer roles · Remote"
              onChange={(e) => onChange({ ...site, availability: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
            />
            <FieldError message={errors["site.availability"]} />
          </div>

          <div>
            <label
              htmlFor="site-resume"
              className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
            >
              Resume / CV URL or path (optional)
            </label>
            <input
              id="site-resume"
              type="text"
              value={site.resumeUrl}
              placeholder="/certs/resume.pdf or https://..."
              onChange={(e) => onChange({ ...site, resumeUrl: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
            />
            <FieldError message={errors["site.resumeUrl"]} />
          </div>
        </div>

        <ImageUploadField
          id="site-photo"
          label="Hero photo"
          value={site.photoUrl}
          onChange={(photoUrl) => onChange({ ...site, photoUrl })}
          rounded
          error={errors["site.photoUrl"]}
        />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
              Taglines
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({ ...site, taglines: [...site.taglines, "New Tag"] })
              }
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
            >
              + Add tagline
            </button>
          </div>
          <FieldError message={errors["site.taglines"]} />

          <div className="space-y-2">
            {site.taglines.map((tag, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={tag}
                  aria-label={`Tagline ${index + 1}`}
                  onChange={(e) => {
                    const next = [...site.taglines];
                    next[index] = e.target.value;
                    onChange({ ...site, taglines: next });
                  }}
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() =>
                    onChange({
                      ...site,
                      taglines: moveItem(site.taglines, index, -1),
                    })
                  }
                  aria-label="Move tagline up"
                  className="rounded-xl border border-[var(--border)] px-2.5 py-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-35"
                >
                  Up
                </button>
                <button
                  type="button"
                  disabled={index === site.taglines.length - 1}
                  onClick={() =>
                    onChange({
                      ...site,
                      taglines: moveItem(site.taglines, index, 1),
                    })
                  }
                  aria-label="Move tagline down"
                  className="rounded-xl border border-[var(--border)] px-2.5 py-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-35"
                >
                  Down
                </button>
                <button
                  type="button"
                  disabled={site.taglines.length <= 1}
                  onClick={() =>
                    onChange({
                      ...site,
                      taglines: site.taglines.filter((_, i) => i !== index),
                    })
                  }
                  aria-label="Delete tagline"
                  className="rounded-xl border border-[var(--border)] px-2.5 py-1.5 font-mono text-xs text-[var(--accent-game)] disabled:opacity-35"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

interface AboutEditorProps {
  about: AboutConfig;
  onChange: (next: AboutConfig) => void;
  errors: Record<string, string>;
}

export function AboutEditor({ about, onChange, errors }: AboutEditorProps) {
  const [newSkill, setNewSkill] = useState("");

  function addSkill() {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!about.skills.includes(trimmed)) {
      onChange({ ...about, skills: [...about.skills, trimmed] });
    }
    setNewSkill("");
  }

  return (
    <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div>
        <h2 className="font-heading text-xl font-medium text-[var(--text)]">
          About & Skills
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Lead statement, supporting sentences, and stack chips.
        </p>
      </div>

      <div>
        <label
          htmlFor="about-statement"
          className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
        >
          Lead statement
        </label>
        <textarea
          id="about-statement"
          rows={2}
          value={about.statement}
          onChange={(e) => onChange({ ...about, statement: e.target.value })}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
        />
        <FieldError message={errors["about.statement"]} />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
            Short sentences
          </span>
          <button
            type="button"
            onClick={() => onChange({ ...about, paragraphs: [...about.paragraphs, ""] })}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
          >
            + Add sentence
          </button>
        </div>

        <div className="space-y-2.5">
          {about.paragraphs.map((paragraph, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={paragraph}
                  aria-label={`Sentence ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...about.paragraphs];
                    next[idx] = e.target.value;
                    onChange({ ...about, paragraphs: next });
                  }}
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onChange({
                        ...about,
                        paragraphs: moveItem(about.paragraphs, idx, -1),
                      })
                    }
                    className="rounded-lg border border-[var(--border)] px-2 py-1 font-mono text-[11px] text-[var(--muted)] disabled:opacity-35"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...about,
                        paragraphs: about.paragraphs.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-[var(--border)] px-2 py-1 font-mono text-[11px] text-[var(--accent-game)]"
                  >
                    Del
                  </button>
                </div>
              </div>
              <FieldError message={errors[`about.paragraphs.${idx}`]} />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <span className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
          Skills
        </span>

        <div className="flex gap-2">
          <input
            type="text"
            value={newSkill}
            placeholder="Add a skill (e.g. Docker)"
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
          />
          <button
            type="button"
            onClick={addSkill}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
          >
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {about.skills.map((skill, idx) => (
            <span
              key={`${skill}-${idx}`}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs text-[var(--text)]"
            >
              <span>{skill}</span>
              <button
                type="button"
                aria-label={`Remove ${skill}`}
                onClick={() =>
                  onChange({
                    ...about,
                    skills: about.skills.filter((_, i) => i !== idx),
                  })
                }
                className="font-mono text-[11px] text-[var(--muted)] hover:text-[var(--accent-game)]"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
