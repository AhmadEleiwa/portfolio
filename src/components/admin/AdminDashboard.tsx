"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  portfolioContentSchema,
  type PortfolioContent,
  type StoreData,
} from "@/lib/validation/schemas";
import { AdminNav } from "./AdminNav";
import { ContactEditor, SettingsEditor } from "./editors/ContactSettingsEditors";
import { CoursesEditor, ExperienceEditor, ProjectsEditor } from "./editors/ListEditors";
import { AboutEditor, SiteEditor } from "./editors/SiteAboutEditors";

type EditorTab =
  | "overview"
  | "site"
  | "about"
  | "projects"
  | "experience"
  | "courses"
  | "contact"
  | "settings";

const TABS: Array<{ id: EditorTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "site", label: "Site & Hero" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "courses", label: "Courses" },
  { id: "contact", label: "Contact" },
  { id: "settings", label: "Settings" },
];

interface AdminDashboardProps {
  initialStore: StoreData;
  adminEmail: string;
  storageMode?: string;
}

export function AdminDashboard({ initialStore, adminEmail, storageMode }: AdminDashboardProps) {
  const initialDraft = initialStore.draftContent ?? initialStore.content;
  const [content, setContent] = useState<PortfolioContent>(initialDraft);
  const [publishedContent, setPublishedContent] = useState<PortfolioContent>(
    initialStore.content
  );
  const [hasServerDraft, setHasServerDraft] = useState(
    Boolean(initialStore.draftContent)
  );
  const [lastPublishedAt, setLastPublishedAt] = useState(initialStore.updatedAt);
  const [activeTab, setActiveTab] = useState<EditorTab>("overview");

  const [draftState, setDraftState] = useState<"idle" | "saving" | "saved" | "error">(
    initialStore.draftContent ? "saved" : "idle"
  );
  const [publishStatus, setPublishStatus] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const lastSavedJsonRef = useRef<string>(JSON.stringify(initialDraft));

  const validationErrors = useMemo(() => {
    const result = portfolioContentSchema.safeParse(content);
    const map: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path.join(".");
        if (!map[key]) map[key] = issue.message;
      }
    }
    return map;
  }, [content]);

  const errorCount = Object.keys(validationErrors).length;
  const hasUnsavedVsPublished =
    JSON.stringify(content) !== JSON.stringify(publishedContent);

  useEffect(() => {
    const serialized = JSON.stringify(content);
    if (serialized === lastSavedJsonRef.current) return;
    if (errorCount > 0) return;

    const timer = window.setTimeout(async () => {
      setDraftState("saving");
      try {
        const response = await fetch("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "draft", content }),
        });
        if (!response.ok) {
          setDraftState("error");
          return;
        }
        lastSavedJsonRef.current = serialized;
        setHasServerDraft(true);
        setDraftState("saved");
      } catch {
        setDraftState("error");
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [content, errorCount]);

  async function handlePublish() {
    setPublishStatus(null);
    if (errorCount > 0) {
      setPublishStatus("Fix validation errors before publishing.");
      return;
    }

    setPublishing(true);
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "publish", content }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        store?: StoreData;
        error?: string;
      };
      if (!response.ok || !payload.store) {
        setPublishStatus(payload.error ?? "Failed to publish.");
        return;
      }
      setPublishedContent(payload.store.content);
      setContent(payload.store.content);
      lastSavedJsonRef.current = JSON.stringify(payload.store.content);
      setLastPublishedAt(payload.store.updatedAt);
      setHasServerDraft(false);
      setDraftState("idle");
      setPublishStatus("Published live to the portfolio.");
    } catch {
      setPublishStatus("Network error while publishing.");
    } finally {
      setPublishing(false);
    }
  }

  async function handleDiscardDraft() {
    setPublishStatus(null);
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "discard" }),
      });
      if (!response.ok) return;
      setContent(publishedContent);
      lastSavedJsonRef.current = JSON.stringify(publishedContent);
      setHasServerDraft(false);
      setDraftState("idle");
      setPublishStatus("Draft discarded; restored last published version.");
    } catch {
      setPublishStatus("Failed to discard draft.");
    }
  }

  const formattedPublishedDate = lastPublishedAt.replace("T", " ").slice(0, 16) + " UTC";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <AdminNav email={adminEmail} />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
              Last published · {formattedPublishedDate}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {errorCount > 0
                ? `${errorCount} validation issue${errorCount === 1 ? "" : "s"} in draft`
                : draftState === "saving"
                  ? "Auto-saving draft..."
                  : hasServerDraft || hasUnsavedVsPublished
                    ? "Draft auto-saved (not yet published)"
                    : "Published version is up to date"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasServerDraft || hasUnsavedVsPublished ? (
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)] hover:text-[var(--text)]"
              >
                Discard draft
              </button>
            ) : null}

            <button
              type="button"
              disabled={publishing || errorCount > 0}
              onClick={handlePublish}
              className="rounded-xl bg-[var(--inverse-bg)] px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--inverse-text)] hover:opacity-90 disabled:opacity-50"
            >
              {publishing ? "Publishing..." : "Save and publish"}
            </button>
          </div>
        </div>

        {publishStatus ? (
          <p
            role="status"
            className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)]"
          >
            {publishStatus}
          </p>
        ) : null}

        <div className="mb-6 flex gap-1.5 overflow-x-auto pb-2" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-xl border px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.1em] ${
                activeTab === tab.id
                  ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                id: "site" as EditorTab,
                title: "Site & Hero",
                meta: `${content.site.taglines.length} taglines · ${content.site.photoUrl ? "Photo set" : "Initials placeholder"}`,
              },
              {
                id: "about" as EditorTab,
                title: "About & Skills",
                meta: `${content.about.skills.length} skills · ${content.about.paragraphs.length} paragraphs`,
              },
              {
                id: "projects" as EditorTab,
                title: "Projects",
                meta: `${content.projects.filter((p) => p.visible).length} visible of ${content.projects.length}`,
              },
              {
                id: "experience" as EditorTab,
                title: "Experience",
                meta: `${content.experience.filter((e) => e.visible).length} visible of ${content.experience.length}`,
              },
              {
                id: "courses" as EditorTab,
                title: "Courses",
                meta: `${content.courses.filter((c) => c.visible).length} visible of ${content.courses.length}`,
              },
              {
                id: "contact" as EditorTab,
                title: "Find me & Contact",
                meta: `${content.contact.links.length} links · Phone ${content.contact.showPhone ? "shown" : "hidden"}`,
              },
              {
                id: "settings" as EditorTab,
                title: "Settings & SEO",
                meta: `Autoplay ${content.sectionSettings.autoplaySeconds}s`,
              },
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveTab(card.id)}
                className="flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left hover:border-[var(--text)]"
              >
                <span className="font-heading text-lg font-medium text-[var(--text)]">
                  {card.title}
                </span>
                <span className="mt-1.5 font-mono text-xs text-[var(--muted)]">
                  {card.meta}
                </span>
              </button>
            ))}

            <Link
              href="/admin/theme"
              className="flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left hover:border-[var(--text)]"
            >
              <span className="font-heading text-lg font-medium text-[var(--text)]">
                Theme Manager
              </span>
              <span className="mt-1.5 font-mono text-xs text-[var(--muted)]">
                Colors, fonts, contrast &amp; live preview
              </span>
            </Link>

            <div className="flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <span className="font-heading text-lg font-medium text-[var(--text)]">
                Environment
              </span>
              <span className="mt-1.5 font-mono text-xs text-[var(--muted)]">
                Storage: {storageMode ?? "local"}
              </span>
              <ul className="mt-3 space-y-1 font-mono text-xs text-[var(--muted)]">
                <li>Redis: UPSTASH_REDIS_REST_URL/TOKEN or KV_REST_API_URL/TOKEN</li>
                <li>Blobs: BLOB_READ_WRITE_TOKEN</li>
              </ul>
            </div>
          </div>
        ) : null}

        {activeTab === "site" ? (
          <SiteEditor
            site={content.site}
            onChange={(site) => setContent((prev) => ({ ...prev, site }))}
            errors={validationErrors}
          />
        ) : null}

        {activeTab === "about" ? (
          <AboutEditor
            about={content.about}
            onChange={(about) => setContent((prev) => ({ ...prev, about }))}
            errors={validationErrors}
          />
        ) : null}

        {activeTab === "projects" ? (
          <ProjectsEditor
            projects={content.projects}
            onChange={(projects) => setContent((prev) => ({ ...prev, projects }))}
            errors={validationErrors}
          />
        ) : null}

        {activeTab === "experience" ? (
          <ExperienceEditor
            experience={content.experience}
            onChange={(experience) => setContent((prev) => ({ ...prev, experience }))}
            errors={validationErrors}
          />
        ) : null}

        {activeTab === "courses" ? (
          <CoursesEditor
            courses={content.courses}
            onChange={(courses) => setContent((prev) => ({ ...prev, courses }))}
            errors={validationErrors}
          />
        ) : null}

        {activeTab === "contact" ? (
          <ContactEditor
            contact={content.contact}
            onChange={(contact) => setContent((prev) => ({ ...prev, contact }))}
            errors={validationErrors}
          />
        ) : null}

        {activeTab === "settings" ? (
          <SettingsEditor
            sectionSettings={content.sectionSettings}
            seo={content.site.seo}
            onChangeSettings={(sectionSettings) =>
              setContent((prev) => ({ ...prev, sectionSettings }))
            }
            onChangeSeo={(seo) =>
              setContent((prev) => ({
                ...prev,
                site: { ...prev.site, seo },
              }))
            }
            errors={validationErrors}
          />
        ) : null}
      </div>
    </div>
  );
}
