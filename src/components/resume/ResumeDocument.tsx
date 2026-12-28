import type { ResumeConfig } from "@/lib/validation/schemas";

interface ResumeDocumentProps {
  resume: ResumeConfig;
}

export function ResumeDocument({ resume }: ResumeDocumentProps) {
  const isCompact = resume.density === "compact";
  const baseText = isCompact ? "text-[10.5px] leading-[1.4]" : "text-[11.5px] leading-[1.46]";
  const sectionGap = isCompact ? "mt-2.5" : "mt-3.5";
  const headingClass =
    "border-b border-[#111111] pb-0.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#111111]";

  const visibleEducation = resume.education.filter((e) => e.visible);
  const visibleExperience = resume.experience.filter((e) => e.visible);
  const visibleCourses = resume.courses.filter((c) => c.visible);
  const visibleLeadership = resume.leadership.filter((l) => l.visible);

  return (
    <article
      className={`resume-sheet mx-auto w-full max-w-[8.5in] bg-white text-[#111111] shadow-sm ring-1 ring-black/10 ${
        isCompact ? "px-8 py-6" : "px-10 py-9"
      } ${baseText}`}
    >
      {/* Header */}
      <header className="text-center">
        <h1 className="text-[20px] font-bold tracking-tight text-[#111111]">
          {resume.fullName}
        </h1>
        {resume.location ? (
          <p className="mt-0.5 text-[11px] text-[#111111]">{resume.location}</p>
        ) : null}
        <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] leading-[1.45] text-[#111111]">
          {resume.phone ? <span>{resume.phone}</span> : null}
          {resume.phone && resume.email ? <span>|</span> : null}
          {resume.email ? (
            <a
              href={`mailto:${resume.email}`}
              className="text-[#1d4ed8] underline decoration-[#1d4ed8]/60 underline-offset-[3px]"
            >
              {resume.email}
            </a>
          ) : null}
        </p>
        {resume.links.length > 0 ? (
          <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[11px] leading-[1.45]">
            {resume.links.map((link, idx) => (
              <span key={`${link.label}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 ? <span className="mr-1.5 text-[#555]">|</span> : null}
                <span>{link.label}:</span>
                {link.url ? (
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1d4ed8] underline decoration-[#1d4ed8]/60 underline-offset-[3px]"
                  >
                    {link.value}
                  </a>
                ) : (
                  <span>{link.value}</span>
                )}
              </span>
            ))}
          </p>
        ) : null}
      </header>

      {/* Professional Summary */}
      {resume.summary ? (
        <section className={sectionGap}>
          <h2 className={headingClass}>PROFESSIONAL SUMMARY</h2>
          <p className="mt-1 text-left text-[#111111]">{resume.summary}</p>
        </section>
      ) : null}

      {/* Education */}
      {visibleEducation.length > 0 ? (
        <section className={sectionGap}>
          <h2 className={headingClass}>EDUCATION</h2>
          <div className="mt-1 space-y-1.5">
            {visibleEducation.map((edu) => (
              <div key={edu.id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold uppercase text-[#111111]">{edu.institution}</p>
                  <p className="font-semibold text-[#111111]">{edu.degree}</p>
                </div>
                <div className="shrink-0 text-right">
                  {edu.location ? (
                    <p className="font-semibold text-[#111111]">{edu.location}</p>
                  ) : null}
                  {edu.graduation ? (
                    <p className="italic text-[#111111]">{edu.graduation}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Professional Experience */}
      {visibleExperience.length > 0 ? (
        <section className={sectionGap}>
          <h2 className={headingClass}>PROFESSIONAL EXPERIENCE</h2>
          <div className={isCompact ? "mt-1 space-y-2" : "mt-1.5 space-y-2.5"}>
            {visibleExperience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-bold text-[#111111]">
                    {exp.company}
                    {exp.subtitle ? (
                      <span className="font-semibold italic"> – {exp.subtitle}</span>
                    ) : null}
                  </p>
                  {exp.location ? (
                    <span className="shrink-0 font-bold text-[#111111]">
                      {exp.location}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-bold text-[#111111]">{exp.role}</p>
                  <span className="shrink-0 font-bold text-[#111111]">
                    {exp.dateRange}
                  </span>
                </div>
                <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[#111111]">
                  {exp.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="pl-0.5">
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Courses & Certifications */}
      {resume.showCourses && visibleCourses.length > 0 ? (
        <section className={sectionGap}>
          <h2 className={headingClass}>COURSES &amp; CERTIFICATIONS</h2>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#111111]">
            {visibleCourses.map((course) => (
              <li key={course.id} className="pl-0.5">
                <span className="font-bold">{course.title}</span> — {course.provider}
                {course.year ? ` (${course.year})` : ""}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Leadership & Engagement */}
      {visibleLeadership.length > 0 ? (
        <section className={sectionGap}>
          <h2 className={headingClass}>LEADERSHIP &amp; ENGAGEMENT</h2>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#111111]">
            {visibleLeadership.map((item) => (
              <li key={item.id} className="pl-0.5">
                <span className="font-bold">{item.title}:</span> {item.description}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Additional Information */}
      {resume.languages || resume.technicalSkills || resume.keyCompetencies ? (
        <section className={sectionGap}>
          <h2 className={headingClass}>ADDITIONAL INFORMATION</h2>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#111111]">
            {resume.languages ? (
              <li className="pl-0.5">
                <span className="font-bold">Languages:</span> {resume.languages}
              </li>
            ) : null}
            {resume.technicalSkills ? (
              <li className="pl-0.5">
                <span className="font-bold">Technical Skills:</span>{" "}
                {resume.technicalSkills}
              </li>
            ) : null}
            {resume.keyCompetencies ? (
              <li className="pl-0.5">
                <span className="font-bold">Key Competencies:</span>{" "}
                {resume.keyCompetencies}
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
