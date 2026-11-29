import { getVisibleSections } from "@/lib/content/service";
import type { PortfolioContent, ThemeDefinition } from "@/lib/validation/schemas";
import { AboutScene } from "./AboutScene";
import { AssistantProvider } from "./AssistantContext";
import { ContactScene } from "./ContactScene";
import { CoursesScene } from "./CoursesScene";
import { ExperienceScene } from "./ExperienceScene";
import { HeroScene } from "./HeroScene";
import { ProjectsScene } from "./ProjectsScene";
import { SectionDots } from "./SectionDots";
import { TopBar } from "./TopBar";

interface PortfolioShellProps {
  content: PortfolioContent;
  activeTheme: ThemeDefinition;
  pairedTheme: ThemeDefinition | null;
}

export function PortfolioShell({
  content,
  activeTheme,
  pairedTheme,
}: PortfolioShellProps) {
  const visibleSections = getVisibleSections(content);
  const visibleProjects = content.projects
    .filter((p) => p.visible)
    .sort((a, b) => a.order - b.order);
  const visibleExperience = content.experience
    .filter((e) => e.visible)
    .sort((a, b) => a.order - b.order);
  const visibleCourses = content.courses
    .filter((c) => c.visible)
    .sort((a, b) => a.order - b.order);

  const heroIndex = visibleSections.findIndex((s) => s.id === "hero");
  const afterHeroSection =
    heroIndex >= 0 ? visibleSections[heroIndex + 1] : visibleSections[0];

  const hasProjects = visibleSections.some((s) => s.id === "projects");
  const hasContact = visibleSections.some((s) => s.id === "contact");
  const autoplaySeconds = content.sectionSettings.autoplaySeconds ?? 5;

  return (
    <AssistantProvider siteName={content.site.name}>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--inverse-bg)] focus:px-3 focus:py-2 focus:text-xs focus:text-[var(--inverse-text)]"
        >
          Skip to content
        </a>

        <TopBar
          siteName={content.site.name}
          sections={visibleSections}
          hasPairedTheme={Boolean(pairedTheme)}
          activeThemeName={activeTheme.name}
          isDefaultDark={activeTheme.isDark}
          pairedThemeName={pairedTheme?.name}
        />

        <SectionDots sections={visibleSections} />

        <main id="main-content">
          {visibleSections.map((section) => {
            switch (section.id) {
              case "hero":
                return (
                  <HeroScene
                    key={section.id}
                    site={content.site}
                    nextSectionId={afterHeroSection?.id}
                    hasProjects={hasProjects}
                    hasContact={hasContact}
                  />
                );
              case "about":
                return (
                  <AboutScene
                    key={section.id}
                    about={content.about}
                    label={section.label}
                  />
                );
              case "projects":
                return (
                  <ProjectsScene
                    key={section.id}
                    projects={visibleProjects}
                    autoplaySeconds={autoplaySeconds}
                    label={section.label}
                  />
                );
              case "experience":
                return (
                  <ExperienceScene
                    key={section.id}
                    experience={visibleExperience}
                    autoplaySeconds={autoplaySeconds}
                    label={section.label}
                  />
                );
              case "courses":
                return (
                  <CoursesScene
                    key={section.id}
                    courses={visibleCourses}
                    autoplaySeconds={autoplaySeconds}
                    label={section.label}
                  />
                );
              case "contact":
                return (
                  <ContactScene
                    key={section.id}
                    contact={content.contact}
                    siteName={content.site.name}
                    availability={content.site.availability}
                    resumeUrl={content.site.resumeUrl}
                    label={section.label}
                  />
                );
            }
          })}
        </main>
      </div>
    </AssistantProvider>
  );
}
