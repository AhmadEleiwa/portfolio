"use client";

import { useState } from "react";
import Link from "next/link";
import { ResumeDocument } from "@/components/resume/ResumeDocument";
import { SUMMARY_PRESETS } from "@/lib/resume/defaults";
import { downloadResumePdf } from "@/lib/resume/pdf";
import type {
  PortfolioContent,
  ResumeConfig,
  ResumeCourse,
  ResumeEducation,
  ResumeExperience,
  ResumeLeadership,
} from "@/lib/validation/schemas";
import { AdminNav } from "./AdminNav";
import { createClientId, moveItem } from "./listHelpers";

interface ResumeBuilderProps {
  initialResume: ResumeConfig;
  portfolioContent: PortfolioContent;
  adminEmail: string;
}

type BuilderTab = "summary" | "courses" | "experience" | "header" | "additional";

const TABS: Array<{ id: BuilderTab; label: string }> = [
  { id: "summary", label: "Job & Summary" },
  { id: "courses", label: "Courses" },
  { id: "experience", label: "Experience" },
  { id: "header", label: "Header & Edu" },
  { id: "additional", label: "Skills & Info" },
];

export function ResumeBuilder({
  initialResume,
  portfolioContent,
  adminEmail,
}: ResumeBuilderProps) {
  const [resume, setResume] = useState<ResumeConfig>(initialResume);
  const [activeTab, setActiveTab] = useState<BuilderTab>("summary");
  const [jobDescription, setJobDescription] = useState("");
  const [matchedKeywords, setMatchedKeywords] = useState<string[]>([]);
  const [tailoring, setTailoring] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function saveResume() {
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/admin/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resume),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        issues?: Array<{ path: string; message: string }>;
        resume?: ResumeConfig;
      };
      if (!response.ok) {
        const firstIssue = payload.issues?.[0];
        setErrorMessage(
          firstIssue
            ? `${firstIssue.path}: ${firstIssue.message}`
            : (payload.error ?? "Failed to save resume.")
        );
        return;
      }
      if (payload.resume) {
        setResume(payload.resume);
      }
      setStatusMessage("Resume saved.");
    } catch {
      setErrorMessage("Network error while saving resume.");
    } finally {
      setSaving(false);
    }
  }

  async function tailorSummaryForJob() {
    if (!resume.targetRole.trim()) {
      setErrorMessage("Enter a target job title first.");
      return;
    }
    setTailoring(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/admin/resume/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole: resume.targetRole,
          jobDescription,
          technicalSkills: resume.technicalSkills,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        summary?: string;
        matchedKeywords?: string[];
        source?: string;
        error?: string;
      };
      if (!response.ok || !payload.summary) {
        setErrorMessage(payload.error ?? "Unable to tailor summary.");
        return;
      }
      setResume((prev) => ({ ...prev, summary: payload.summary! }));
      setMatchedKeywords(payload.matchedKeywords ?? []);
      setStatusMessage(
        payload.source === "ai"
          ? "Summary tailored with AI for this job."
          : "Summary tailored for your target role and job keywords."
      );
    } catch {
      setErrorMessage("Network error while tailoring summary.");
    } finally {
      setTailoring(false);
    }
  }

  function syncCoursesFromPortfolio() {
    const existingById = new Map(resume.courses.map((c) => [c.id, c]));
    const synced: ResumeCourse[] = portfolioContent.courses
      .filter((c) => c.visible)
      .sort((a, b) => a.order - b.order)
      .map((c) => ({
        id: c.id,
        title: c.title,
        provider: c.provider,
        year: c.year,
        visible: existingById.get(c.id)?.visible ?? true,
      }));
    const customOnly = resume.courses.filter(
      (c) => !portfolioContent.courses.some((pc) => pc.id === c.id)
    );
    setResume((prev) => ({
      ...prev,
      showCourses: true,
      courses: [...synced, ...customOnly],
    }));
    setStatusMessage(`Synced ${synced.length} courses from portfolio.`);
  }

  function syncExperienceFromPortfolio() {
    const existingIds = new Set(resume.experience.map((e) => e.id));
    const additions: ResumeExperience[] = portfolioContent.experience
      .filter((e) => e.visible && !existingIds.has(e.id))
      .sort((a, b) => a.order - b.order)
      .map((e) => ({
        id: e.id,
        company: e.company,
        subtitle: "",
        role: e.role,
        location: e.location,
        dateRange: e.dateRange,
        bullets: e.bullets,
        visible: true,
      }));
    if (additions.length === 0) {
      setStatusMessage("All visible portfolio experience entries are already in the resume.");
      return;
    }
    setResume((prev) => ({
      ...prev,
      experience: [...additions, ...prev.experience],
    }));
    setStatusMessage(`Added ${additions.length} new experience role(s) from portfolio.`);
  }

  function syncSkillsFromPortfolio() {
    const skillsText = portfolioContent.about.skills.join(", ");
    setResume((prev) => ({
      ...prev,
      technicalSkills: skillsText ? `${skillsText}.` : prev.technicalSkills,
    }));
    setStatusMessage("Synced technical skills from portfolio.");
  }

  return (
    <div className="resume-print-root min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <AdminNav email={adminEmail} />

      <main className="resume-print-main mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {/* Top Action Bar */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div>
            <h1 className="font-heading text-xl font-medium text-[var(--text)]">
              Resume Builder
            </h1>
            <p className="text-xs text-[var(--muted)]">
              Customize your summary per job, sync latest courses, and download as PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Resume density"
              value={resume.density}
              onChange={(e) =>
                setResume((prev) => ({
                  ...prev,
                  density: e.target.value as "compact" | "standard",
                }))
              }
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)]"
            >
              <option value="compact">Compact (1-Page)</option>
              <option value="standard">Standard</option>
            </select>

            <button
              type="button"
              onClick={syncCoursesFromPortfolio}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
            >
              Sync courses
            </button>

            <Link
              href="/resume"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
            >
              Open /resume
            </Link>

            <button
              type="button"
              onClick={saveResume}
              disabled={saving}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text)] hover:border-[var(--text)] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save resume"}
            </button>

            <button
              type="button"
              disabled={downloading}
              onClick={async () => {
                setDownloading(true);
                try {
                  await downloadResumePdf(resume);
                } finally {
                  setDownloading(false);
                }
              }}
              className="rounded-xl bg-[var(--inverse-bg)] px-4 py-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--inverse-text)] hover:opacity-90 disabled:opacity-50"
            >
              {downloading ? "Generating..." : "Download PDF"}
            </button>
          </div>
        </div>

        {statusMessage ? (
          <div className="no-print mb-4 rounded-xl border border-[var(--accent-ai)]/40 bg-[var(--surface)] px-4 py-2.5 font-mono text-xs text-[var(--accent-ai)]">
            {statusMessage}
          </div>
        ) : null}

        {errorMessage ? (
          <div className="no-print mb-4 rounded-xl border border-[var(--accent-game)]/40 bg-[var(--surface)] px-4 py-2.5 font-mono text-xs text-[var(--accent-game)]">
            {errorMessage}
          </div>
        ) : null}

        <div className="resume-print-grid grid gap-6 lg:grid-cols-[460px_1fr] lg:items-start">
          {/* Left Editor Panel */}
          <div className="no-print space-y-4">
            <div
              role="tablist"
              aria-label="Resume sections"
              className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-3 py-1.5 font-mono text-xs transition-colors ${
                    activeTab === tab.id
                      ? "bg-[var(--inverse-bg)] text-[var(--inverse-text)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "summary" ? (
              <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    Target Job Title
                  </label>
                  <input
                    type="text"
                    value={resume.targetRole}
                    onChange={(e) =>
                      setResume((prev) => ({ ...prev, targetRole: e.target.value }))
                    }
                    placeholder="e.g. AI Engineer, Full-Stack Developer"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                  />
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    Quick Role Presets
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUMMARY_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setResume((prev) => ({
                            ...prev,
                            targetRole: preset.targetRole,
                            summary: preset.summary,
                          }))
                        }
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] hover:border-[var(--text)]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    Paste Job Description (optional, for tailoring)
                  </label>
                  <textarea
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job posting here to tailor your summary..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={tailoring}
                      onClick={tailorSummaryForJob}
                      className="rounded-xl bg-[var(--inverse-bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--inverse-text)] hover:opacity-90 disabled:opacity-50"
                    >
                      {tailoring ? "Tailoring..." : "Tailor Summary for Job"}
                    </button>
                    {matchedKeywords.length > 0 ? (
                      <span className="font-mono text-[11px] text-[var(--accent-ai)]">
                        Matched: {matchedKeywords.join(", ")}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    Professional Summary
                  </label>
                  <textarea
                    rows={6}
                    value={resume.summary}
                    onChange={(e) =>
                      setResume((prev) => ({ ...prev, summary: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                  />
                </div>
              </section>
            ) : null}

            {activeTab === "courses" ? (
              <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 font-mono text-xs text-[var(--text)]">
                    <input
                      type="checkbox"
                      checked={resume.showCourses}
                      onChange={(e) =>
                        setResume((prev) => ({ ...prev, showCourses: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[var(--inverse-bg)]"
                    />
                    Show Courses &amp; Certifications section
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={syncCoursesFromPortfolio}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] hover:border-[var(--text)]"
                    >
                      Sync from Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setResume((prev) => ({
                          ...prev,
                          courses: [
                            ...prev.courses,
                            {
                              id: createClientId("rcourse"),
                              title: "New Certification",
                              provider: "Provider",
                              year: "2026",
                              visible: true,
                            },
                          ],
                        }))
                      }
                      className="rounded-lg bg-[var(--inverse-bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--inverse-text)]"
                    >
                      + Add
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {resume.courses.map((course, idx) => (
                    <div
                      key={course.id}
                      className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 font-mono text-xs text-[var(--text)]">
                          <input
                            type="checkbox"
                            checked={course.visible}
                            onChange={(e) =>
                              setResume((prev) => ({
                                ...prev,
                                courses: prev.courses.map((c, i) =>
                                  i === idx ? { ...c, visible: e.target.checked } : c
                                ),
                              }))
                            }
                          />
                          Include in resume
                        </label>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              setResume((prev) => ({
                                ...prev,
                                courses: moveItem(prev.courses, idx, -1),
                              }))
                            }
                            className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[11px] disabled:opacity-35"
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setResume((prev) => ({
                                ...prev,
                                courses: prev.courses.filter((_, i) => i !== idx),
                              }))
                            }
                            className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-game)]"
                          >
                            Del
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={course.title}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            courses: prev.courses.map((c, i) =>
                              i === idx ? { ...c, title: e.target.value } : c
                            ),
                          }))
                        }
                        placeholder="Course / Certification title"
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={course.provider}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              courses: prev.courses.map((c, i) =>
                                i === idx ? { ...c, provider: e.target.value } : c
                              ),
                            }))
                          }
                          placeholder="Provider"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={course.year}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              courses: prev.courses.map((c, i) =>
                                i === idx ? { ...c, year: e.target.value } : c
                              ),
                            }))
                          }
                          placeholder="Date / Year"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {activeTab === "experience" ? (
              <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                    Professional Experience
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={syncExperienceFromPortfolio}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px]"
                    >
                      Sync from Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setResume((prev) => ({
                          ...prev,
                          experience: [
                            ...prev.experience,
                            {
                              id: createClientId("rexp"),
                              company: "Company",
                              subtitle: "",
                              role: "Software Engineer",
                              location: "Remote",
                              dateRange: "2026 - Present",
                              bullets: ["Delivered measurable impact."],
                              visible: true,
                            },
                          ],
                        }))
                      }
                      className="rounded-lg bg-[var(--inverse-bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--inverse-text)]"
                    >
                      + Add role
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {resume.experience.map((exp, idx) => (
                    <div
                      key={exp.id}
                      className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 font-mono text-xs">
                          <input
                            type="checkbox"
                            checked={exp.visible}
                            onChange={(e) =>
                              setResume((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item, i) =>
                                  i === idx ? { ...item, visible: e.target.checked } : item
                                ),
                              }))
                            }
                          />
                          Visible
                        </label>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              setResume((prev) => ({
                                ...prev,
                                experience: moveItem(prev.experience, idx, -1),
                              }))
                            }
                            className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[11px] disabled:opacity-35"
                          >
                            Up
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setResume((prev) => ({
                                ...prev,
                                experience: prev.experience.filter((_, i) => i !== idx),
                              }))
                            }
                            className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-game)]"
                          >
                            Del
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, company: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Company"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={exp.subtitle}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, subtitle: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Subtitle (optional)"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Role"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={exp.dateRange}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, dateRange: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Date range"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <input
                        type="text"
                        value={exp.location}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, location: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Location"
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                      />

                      <div className="space-y-1.5">
                        {exp.bullets.map((bullet, bIdx) => (
                          <div key={bIdx} className="flex gap-1.5">
                            <textarea
                              rows={2}
                              value={bullet}
                              onChange={(e) =>
                                setResume((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          bullets: item.bullets.map((b, bi) =>
                                            bi === bIdx ? e.target.value : b
                                          ),
                                        }
                                      : item
                                  ),
                                }))
                              }
                              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs"
                            />
                            <button
                              type="button"
                              disabled={exp.bullets.length <= 1}
                              onClick={() =>
                                setResume((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          bullets: item.bullets.filter((_, bi) => bi !== bIdx),
                                        }
                                      : item
                                  ),
                                }))
                              }
                              className="rounded border border-[var(--border)] px-2 font-mono text-[11px] text-[var(--accent-game)] disabled:opacity-35"
                            >
                              Del
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, bullets: [...item.bullets, ""] } : item
                              ),
                            }))
                          }
                          className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px]"
                        >
                          + Add bullet
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {activeTab === "header" ? (
              <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--muted)]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={resume.fullName}
                      onChange={(e) =>
                        setResume((prev) => ({ ...prev, fullName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--muted)]">
                      Location
                    </label>
                    <input
                      type="text"
                      value={resume.location}
                      onChange={(e) =>
                        setResume((prev) => ({ ...prev, location: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--muted)]">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={resume.phone}
                      onChange={(e) =>
                        setResume((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--muted)]">
                      Email
                    </label>
                    <input
                      type="email"
                      value={resume.email}
                      onChange={(e) =>
                        setResume((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2 border-t border-[var(--border)] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                      Education
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setResume((prev) => ({
                          ...prev,
                          education: [
                            ...prev.education,
                            {
                              id: createClientId("edu"),
                              institution: "University",
                              location: "",
                              degree: "Degree",
                              graduation: "",
                              visible: true,
                            } satisfies ResumeEducation,
                          ],
                        }))
                      }
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px]"
                    >
                      + Add Edu
                    </button>
                  </div>
                  {resume.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3"
                    >
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((item, i) =>
                              i === idx ? { ...item, institution: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Institution"
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((item, i) =>
                              i === idx ? { ...item, degree: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Degree"
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={edu.location}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              education: prev.education.map((item, i) =>
                                i === idx ? { ...item, location: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Location"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={edu.graduation}
                          onChange={(e) =>
                            setResume((prev) => ({
                              ...prev,
                              education: prev.education.map((item, i) =>
                                i === idx ? { ...item, graduation: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Graduation"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {activeTab === "additional" ? (
              <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                      Technical Skills
                    </span>
                    <button
                      type="button"
                      onClick={syncSkillsFromPortfolio}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px]"
                    >
                      Sync from Portfolio
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={resume.technicalSkills}
                    onChange={(e) =>
                      setResume((prev) => ({ ...prev, technicalSkills: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--muted)]">
                    Languages
                  </label>
                  <input
                    type="text"
                    value={resume.languages}
                    onChange={(e) =>
                      setResume((prev) => ({ ...prev, languages: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--muted)]">
                    Key Competencies
                  </label>
                  <input
                    type="text"
                    value={resume.keyCompetencies}
                    onChange={(e) =>
                      setResume((prev) => ({ ...prev, keyCompetencies: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                  />
                </div>

                <div className="space-y-2 border-t border-[var(--border)] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                      Leadership &amp; Engagement
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setResume((prev) => ({
                          ...prev,
                          leadership: [
                            ...prev.leadership,
                            {
                              id: createClientId("lead"),
                              title: "Activity / Role",
                              description: "Details...",
                              visible: true,
                            } satisfies ResumeLeadership,
                          ],
                        }))
                      }
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px]"
                    >
                      + Add item
                    </button>
                  </div>

                  {resume.leadership.map((item, idx) => (
                    <div
                      key={item.id}
                      className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3"
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 font-mono text-xs">
                          <input
                            type="checkbox"
                            checked={item.visible}
                            onChange={(e) =>
                              setResume((prev) => ({
                                ...prev,
                                leadership: prev.leadership.map((l, i) =>
                                  i === idx ? { ...l, visible: e.target.checked } : l
                                ),
                              }))
                            }
                          />
                          Visible
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              leadership: prev.leadership.filter((_, i) => i !== idx),
                            }))
                          }
                          className="font-mono text-[11px] text-[var(--accent-game)]"
                        >
                          Del
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            leadership: prev.leadership.map((l, i) =>
                              i === idx ? { ...l, title: e.target.value } : l
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs"
                      />
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            leadership: prev.leadership.map((l, i) =>
                              i === idx ? { ...l, description: e.target.value } : l
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          {/* Right Live Preview / Print Sheet */}
          <div className="resume-print-wrapper overflow-x-auto rounded-2xl border border-[var(--border)] bg-[#e9e7e0] p-4 sm:p-6">
            <ResumeDocument resume={resume} />
          </div>
        </div>
      </main>
    </div>
  );
}
