import type { CourseItem } from "@/lib/validation/schemas";

interface CoursesSceneProps {
  courses: CourseItem[];
  label?: string;
}

export function CoursesScene({ courses, label = "Courses" }: CoursesSceneProps) {
  if (courses.length === 0) return null;

  return (
    <section
      id="courses"
      aria-labelledby="courses-heading"
      className="scene flex items-center justify-center px-6 py-24"
    >
      <div className="w-full max-w-3xl">
        <p
          id="courses-heading"
          className="mb-8 font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
        >
          {label}
        </p>

        <div className="space-y-4">
          {courses.map((course) => (
            <article
              key={course.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
            >
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                {course.provider}
                {course.year ? ` · ${course.year}` : ""}
              </p>
              <h3 className="mt-2 font-heading text-xl font-medium text-[var(--text)] sm:text-2xl">
                {course.title}
              </h3>
              {course.link ? (
                <a
                  href={course.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block font-mono text-xs text-[var(--text)] underline underline-offset-4 hover:text-[var(--muted)]"
                >
                  Credential
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
