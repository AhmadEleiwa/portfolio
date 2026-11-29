"use client";

import type {
  CourseItem,
  ExperienceItem,
  ProjectItem,
  ProjectTag,
} from "@/lib/validation/schemas";
import { ImageUploadField } from "../ImageUploadField";
import { createClientId, moveItem, reindexOrder } from "../listHelpers";
import { FieldError } from "./SiteAboutEditors";

interface ProjectsEditorProps {
  projects: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
  errors: Record<string, string>;
}

export function ProjectsEditor({ projects, onChange, errors }: ProjectsEditorProps) {
  function updateAt(index: number, patch: Partial<ProjectItem>) {
    const next = projects.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange(next);
  }

  function addProject() {
    const next: ProjectItem[] = [
      ...projects,
      {
        id: createClientId("proj"),
        title: "New Project",
        description: "Short one-line description.",
        problem: "",
        architecture: "",
        metrics: [],
        tag: "ai",
        stack: ["TypeScript"],
        mediaUrl: "",
        link: "",
        repoUrl: "",
        visible: true,
        order: projects.length,
      },
    ];
    onChange(reindexOrder(next));
  }

  return (
    <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-medium text-[var(--text)]">
            Projects
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Reorder, show/hide, and upload project preview media.
          </p>
        </div>
        <button
          type="button"
          onClick={addProject}
          className="rounded-xl bg-[var(--inverse-bg)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--inverse-text)] hover:opacity-90"
        >
          + Add project
        </button>
      </div>

      <div className="space-y-4">
        {projects.map((project, index) => (
          <div
            key={project.id}
            className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--muted)]">
                #{index + 1} · {project.visible ? "Visible" : "Hidden"}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateAt(index, { visible: !project.visible })}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--text)]"
                >
                  {project.visible ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onChange(reindexOrder(moveItem(projects, index, -1)))}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Up
                </button>
                <button
                  type="button"
                  disabled={index === projects.length - 1}
                  onClick={() => onChange(reindexOrder(moveItem(projects, index, 1)))}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Down
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(reindexOrder(projects.filter((_, i) => i !== index)))
                  }
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--accent-game)]"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Title
                </label>
                <input
                  type="text"
                  value={project.title}
                  onChange={(e) => updateAt(index, { title: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`projects.${index}.title`]} />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Tag
                </label>
                <select
                  value={project.tag}
                  onChange={(e) => updateAt(index, { tag: e.target.value as ProjectTag })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                >
                  <option value="ai">AI</option>
                  <option value="web">Web / Full-Stack</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                Description
              </label>
              <textarea
                rows={2}
                value={project.description}
                onChange={(e) => updateAt(index, { description: e.target.value })}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
              />
              <FieldError message={errors[`projects.${index}.description`]} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Stack (comma separated)
                </label>
                <input
                  type="text"
                  value={project.stack.join(", ")}
                  onChange={(e) =>
                    updateAt(index, {
                      stack: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Live demo / primary link
                </label>
                <input
                  type="text"
                  value={project.link}
                  placeholder="https://..."
                  onChange={(e) => updateAt(index, { link: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`projects.${index}.link`]} />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  GitHub repository URL (optional)
                </label>
                <input
                  type="text"
                  value={project.repoUrl}
                  placeholder="https://github.com/..."
                  onChange={(e) => updateAt(index, { repoUrl: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`projects.${index}.repoUrl`]} />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Impact metrics (comma separated, max 4)
                </label>
                <input
                  type="text"
                  value={project.metrics.join(", ")}
                  placeholder="~40% faster backend, 0-to-1 in 1 month"
                  onChange={(e) =>
                    updateAt(index, {
                      metrics: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 4),
                    })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Case study · Engineering problem (optional)
                </label>
                <textarea
                  rows={2}
                  value={project.problem}
                  onChange={(e) => updateAt(index, { problem: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`projects.${index}.problem`]} />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Case study · System architecture (optional)
                </label>
                <textarea
                  rows={2}
                  value={project.architecture}
                  onChange={(e) => updateAt(index, { architecture: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`projects.${index}.architecture`]} />
              </div>
            </div>

            <ImageUploadField
              id={`project-media-${project.id}`}
              label="Media image"
              value={project.mediaUrl}
              onChange={(mediaUrl) => updateAt(index, { mediaUrl })}
              error={errors[`projects.${index}.mediaUrl`]}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

interface ExperienceEditorProps {
  experience: ExperienceItem[];
  onChange: (next: ExperienceItem[]) => void;
  errors: Record<string, string>;
}

export function ExperienceEditor({
  experience,
  onChange,
  errors,
}: ExperienceEditorProps) {
  function updateAt(index: number, patch: Partial<ExperienceItem>) {
    onChange(experience.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addRole() {
    const next: ExperienceItem[] = [
      ...experience,
      {
        id: createClientId("exp"),
        role: "Software Engineer",
        company: "Company",
        location: "Remote",
        dateRange: "2026 - Present",
        bullets: ["Delivered measurable impact."],
        visible: true,
        order: experience.length,
      },
    ];
    onChange(reindexOrder(next));
  }

  return (
    <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-medium text-[var(--text)]">
            Experience
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Roles, dates, and impact bullets shown in the Experience carousel.
          </p>
        </div>
        <button
          type="button"
          onClick={addRole}
          className="rounded-xl bg-[var(--inverse-bg)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--inverse-text)] hover:opacity-90"
        >
          + Add role
        </button>
      </div>

      <div className="space-y-4">
        {experience.map((item, index) => (
          <div
            key={item.id}
            className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--muted)]">
                #{index + 1} · {item.visible ? "Visible" : "Hidden"}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateAt(index, { visible: !item.visible })}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--text)]"
                >
                  {item.visible ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onChange(reindexOrder(moveItem(experience, index, -1)))}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Up
                </button>
                <button
                  type="button"
                  disabled={index === experience.length - 1}
                  onClick={() => onChange(reindexOrder(moveItem(experience, index, 1)))}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Down
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(reindexOrder(experience.filter((_, i) => i !== index)))
                  }
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--accent-game)]"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Role
                </label>
                <input
                  type="text"
                  value={item.role}
                  onChange={(e) => updateAt(index, { role: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`experience.${index}.role`]} />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Company
                </label>
                <input
                  type="text"
                  value={item.company}
                  onChange={(e) => updateAt(index, { company: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`experience.${index}.company`]} />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Date range
                </label>
                <input
                  type="text"
                  value={item.dateRange}
                  onChange={(e) => updateAt(index, { dateRange: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`experience.${index}.dateRange`]} />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Location
                </label>
                <input
                  type="text"
                  value={item.location}
                  onChange={(e) => updateAt(index, { location: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Impact bullets
                </span>
                <button
                  type="button"
                  onClick={() => updateAt(index, { bullets: [...item.bullets, ""] })}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--text)]"
                >
                  + Add bullet
                </button>
              </div>
              <FieldError message={errors[`experience.${index}.bullets`]} />

              {item.bullets.map((bullet, bIdx) => (
                <div key={bIdx} className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) => {
                        const nextBullets = [...item.bullets];
                        nextBullets[bIdx] = e.target.value;
                        updateAt(index, { bullets: nextBullets });
                      }}
                      className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={item.bullets.length <= 1}
                      onClick={() =>
                        updateAt(index, {
                          bullets: item.bullets.filter((_, i) => i !== bIdx),
                        })
                      }
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--accent-game)] disabled:opacity-35"
                    >
                      Del
                    </button>
                  </div>
                  <FieldError message={errors[`experience.${index}.bullets.${bIdx}`]} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

interface CoursesEditorProps {
  courses: CourseItem[];
  onChange: (next: CourseItem[]) => void;
  errors: Record<string, string>;
}

export function CoursesEditor({ courses, onChange, errors }: CoursesEditorProps) {
  function updateAt(index: number, patch: Partial<CourseItem>) {
    onChange(courses.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addCourse() {
    const next: CourseItem[] = [
      ...courses,
      {
        id: createClientId("course"),
        title: "New Course",
        provider: "Provider",
        year: "",
        link: "",
        certificateUrl: "",
        visible: true,
        order: courses.length,
      },
    ];
    onChange(reindexOrder(next));
  }

  return (
    <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-medium text-[var(--text)]">Courses</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Certifications and training programs.
          </p>
        </div>
        <button
          type="button"
          onClick={addCourse}
          className="rounded-xl bg-[var(--inverse-bg)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--inverse-text)] hover:opacity-90"
        >
          + Add course
        </button>
      </div>

      <div className="space-y-4">
        {courses.map((course, index) => (
          <div
            key={course.id}
            className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--muted)]">
                #{index + 1} · {course.visible ? "Visible" : "Hidden"}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateAt(index, { visible: !course.visible })}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--text)]"
                >
                  {course.visible ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onChange(reindexOrder(moveItem(courses, index, -1)))}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Up
                </button>
                <button
                  type="button"
                  disabled={index === courses.length - 1}
                  onClick={() => onChange(reindexOrder(moveItem(courses, index, 1)))}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--muted)] disabled:opacity-35"
                >
                  Down
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(reindexOrder(courses.filter((_, i) => i !== index)))
                  }
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--accent-game)]"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Course title
                </label>
                <input
                  type="text"
                  value={course.title}
                  onChange={(e) => updateAt(index, { title: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`courses.${index}.title`]} />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Provider
                </label>
                <input
                  type="text"
                  value={course.provider}
                  onChange={(e) => updateAt(index, { provider: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`courses.${index}.provider`]} />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Year / Period
                </label>
                <input
                  type="text"
                  value={course.year}
                  onChange={(e) => updateAt(index, { year: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Credential link (optional)
                </label>
                <input
                  type="text"
                  value={course.link}
                  placeholder="https://..."
                  onChange={(e) => updateAt(index, { link: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                />
                <FieldError message={errors[`courses.${index}.link`]} />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Certificate PDF path or URL (optional)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={course.certificateUrl}
                    placeholder="/certs/certificate.pdf"
                    onChange={(e) => updateAt(index, { certificateUrl: e.target.value })}
                    className="min-w-[200px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--text)] focus:border-[var(--text)] focus:outline-none"
                  />
                  {course.certificateUrl ? (
                    <a
                      href={course.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--text)] hover:border-[var(--text)]"
                    >
                      Open PDF
                    </a>
                  ) : null}
                </div>
                <FieldError message={errors[`courses.${index}.certificateUrl`]} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
