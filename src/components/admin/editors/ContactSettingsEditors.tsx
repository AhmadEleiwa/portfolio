"use client";

import type {
  ContactConfig,
  SectionSettings,
  SeoConfig,
} from "@/lib/validation/schemas";
import { moveItem, reindexOrder } from "../listHelpers";
import { FieldError } from "./SiteAboutEditors";

interface ContactEditorProps {
  contact: ContactConfig;
  onChange: (next: ContactConfig) => void;
  errors: Record<string, string>;
}

export function ContactEditor({
  contact,
  onChange,
  errors,
}: ContactEditorProps) {
  return (
    <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div>
        <h2 className="font-heading text-xl font-medium text-[var(--text)]">
          Find Me & Contact
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Footer email, social links, and optional private phone toggle.
        </p>
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
        >
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          value={contact.email}
          onChange={(e) => onChange({ ...contact, email: e.target.value })}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
        />
        <FieldError message={errors["contact.email"]} />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
            Links
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...contact,
                links: [...contact.links, { label: "Link", url: "https://" }],
              })
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text)]"
          >
            + Add link
          </button>
        </div>

        <div className="space-y-2.5">
          {contact.links.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={item.label}
                  placeholder="Label"
                  onChange={(e) => {
                    const next = [...contact.links];
                    next[idx] = { ...next[idx], label: e.target.value };
                    onChange({ ...contact, links: next });
                  }}
                  className="w-36 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <input
                  type="url"
                  value={item.url}
                  placeholder="https://..."
                  onChange={(e) => {
                    const next = [...contact.links];
                    next[idx] = { ...next[idx], url: e.target.value };
                    onChange({ ...contact, links: next });
                  }}
                  className="min-w-[200px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() =>
                    onChange({
                      ...contact,
                      links: moveItem(contact.links, idx, -1),
                    })
                  }
                  className="rounded-xl border border-[var(--border)] px-2.5 py-1.5 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Up
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...contact,
                      links: contact.links.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-xl border border-[var(--border)] px-2.5 py-1.5 font-mono text-xs text-[var(--accent-game)]"
                >
                  Del
                </button>
              </div>
              <FieldError
                message={
                  errors[`contact.links.${idx}.label`] ||
                  errors[`contact.links.${idx}.url`]
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
        <label className="flex items-center gap-2.5 text-sm text-[var(--text)]">
          <input
            type="checkbox"
            checked={contact.showPhone}
            onChange={(e) =>
              onChange({ ...contact, showPhone: e.target.checked })
            }
            className="h-4 w-4 accent-[var(--text)]"
          />
          <span>Show phone number publicly (off by default)</span>
        </label>

        {contact.showPhone ? (
          <input
            type="tel"
            value={contact.phone}
            placeholder="+970 ..."
            onChange={(e) => onChange({ ...contact, phone: e.target.value })}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
          />
        ) : null}
      </div>
    </section>
  );
}

interface SettingsEditorProps {
  sectionSettings: SectionSettings;
  seo: SeoConfig;
  onChangeSettings: (next: SectionSettings) => void;
  onChangeSeo: (next: SeoConfig) => void;
  errors: Record<string, string>;
}

export function SettingsEditor({
  sectionSettings,
  seo,
  onChangeSettings,
  onChangeSeo,
  errors,
}: SettingsEditorProps) {
  return (
    <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div>
        <h2 className="font-heading text-xl font-medium text-[var(--text)]">
          Settings & SEO
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Carousel timing, section order/visibility, and Open Graph metadata.
        </p>
      </div>

      <div>
        <label
          htmlFor="autoplay-seconds"
          className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
        >
          Carousel autoplay interval (seconds)
        </label>
        <input
          id="autoplay-seconds"
          type="number"
          min={2}
          max={30}
          value={sectionSettings.autoplaySeconds}
          onChange={(e) =>
            onChangeSettings({
              ...sectionSettings,
              autoplaySeconds: Number(e.target.value) || 5,
            })
          }
          className="w-32 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 font-mono text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
        />
        <FieldError message={errors["sectionSettings.autoplaySeconds"]} />
      </div>

      <div className="space-y-3">
        <span className="block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
          Section order & visibility
        </span>
        <div className="space-y-2">
          {sectionSettings.sections.map((section, idx) => (
            <div
              key={section.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[var(--muted)]">
                  {section.id}
                </span>
                <input
                  type="text"
                  value={section.label}
                  aria-label={`${section.id} section label`}
                  onChange={(e) => {
                    const next = sectionSettings.sections.map((s, i) =>
                      i === idx ? { ...s, label: e.target.value } : s
                    );
                    onChangeSettings({ ...sectionSettings, sections: next });
                  }}
                  className="w-36 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-sm text-[var(--text)]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = sectionSettings.sections.map((s, i) =>
                      i === idx ? { ...s, visible: !s.visible } : s
                    );
                    onChangeSettings({ ...sectionSettings, sections: next });
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--text)]"
                >
                  {section.visible ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() =>
                    onChangeSettings({
                      ...sectionSettings,
                      sections: reindexOrder(
                        moveItem(sectionSettings.sections, idx, -1)
                      ),
                    })
                  }
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Up
                </button>
                <button
                  type="button"
                  disabled={idx === sectionSettings.sections.length - 1}
                  onClick={() =>
                    onChangeSettings({
                      ...sectionSettings,
                      sections: reindexOrder(
                        moveItem(sectionSettings.sections, idx, 1)
                      ),
                    })
                  }
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Down
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 border-t border-[var(--border)] pt-5">
        <div>
          <label
            htmlFor="seo-title"
            className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
          >
            SEO Title
          </label>
          <input
            id="seo-title"
            type="text"
            value={seo.title}
            onChange={(e) => onChangeSeo({ ...seo, title: e.target.value })}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
          />
          <FieldError message={errors["site.seo.title"]} />
        </div>

        <div>
          <label
            htmlFor="seo-description"
            className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
          >
            SEO Description
          </label>
          <textarea
            id="seo-description"
            rows={2}
            value={seo.description}
            onChange={(e) => onChangeSeo({ ...seo, description: e.target.value })}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
          />
          <FieldError message={errors["site.seo.description"]} />
        </div>
      </div>
    </section>
  );
}
