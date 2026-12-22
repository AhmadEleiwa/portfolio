import { z } from "zod";

export const STORE_VERSION = 1 as const;

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Must be a 6-digit hex color like #16181A");

export const optionalUrlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (val === "") return true;
      if (val.startsWith("/")) return !val.startsWith("//");
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or a site-relative path (/...)" }
  );

export const seoSchema = z.object({
  title: z.string().trim().min(1, "SEO title is required").max(120),
  description: z.string().trim().min(1, "SEO description is required").max(320),
});

export const siteSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  headline: z.string().trim().min(1, "Headline is required").max(220),
  availability: z.string().trim().max(100).default(""),
  resumeUrl: optionalUrlOrPathSchema.default(""),
  taglines: z
    .array(z.string().trim().min(1, "Tagline cannot be empty").max(40))
    .min(1, "At least one tagline is required")
    .max(6),
  photoUrl: optionalUrlOrPathSchema,
  seo: seoSchema,
});

export const aboutSchema = z.object({
  statement: z.string().trim().min(1, "Statement is required").max(280),
  paragraphs: z
    .array(z.string().trim().min(1, "Paragraph cannot be empty").max(400))
    .max(6),
  skills: z.array(z.string().trim().min(1).max(60)).max(60),
});

export const projectTagSchema = z.enum(["ai", "web"]);

export const projectSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, "Project title is required").max(100),
  description: z.string().trim().min(1, "Description is required").max(360),
  problem: z.string().trim().max(400).default(""),
  architecture: z.string().trim().max(700).default(""),
  metrics: z.array(z.string().trim().min(1).max(80)).max(4).default([]),
  tag: projectTagSchema,
  stack: z.array(z.string().trim().min(1).max(40)).max(15),
  mediaUrl: optionalUrlOrPathSchema,
  link: optionalUrlOrPathSchema,
  repoUrl: optionalUrlOrPathSchema.default(""),
  visible: z.boolean(),
  order: z.number().int().min(0),
});

export const experienceSchema = z.object({
  id: z.string().trim().min(1),
  role: z.string().trim().min(1, "Role is required").max(100),
  company: z.string().trim().min(1, "Company is required").max(100),
  location: z.string().trim().max(80),
  dateRange: z.string().trim().min(1, "Date range is required").max(60),
  bullets: z
    .array(z.string().trim().min(1, "Bullet cannot be empty").max(300))
    .min(1, "At least one bullet is required")
    .max(8),
  visible: z.boolean(),
  order: z.number().int().min(0),
});

export const courseSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, "Course title is required").max(140),
  provider: z.string().trim().min(1, "Provider is required").max(100),
  year: z.string().trim().max(30),
  link: optionalUrlOrPathSchema,
  certificateUrl: optionalUrlOrPathSchema.default(""),
  visible: z.boolean(),
  order: z.number().int().min(0),
});

export const contactLinkSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40),
  url: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (val.startsWith("mailto:")) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Must be a valid http(s) URL" }
    ),
});

export const contactSchema = z.object({
  email: z.string().trim().email("Must be a valid email address"),
  links: z.array(contactLinkSchema).max(12),
  showPhone: z.boolean().default(false),
  phone: z.string().trim().max(40).default(""),
});

export const sectionIdSchema = z.enum([
  "hero",
  "about",
  "projects",
  "experience",
  "courses",
  "contact",
]);

export const sectionConfigSchema = z.object({
  id: sectionIdSchema,
  label: z.string().trim().min(1).max(40),
  visible: z.boolean(),
  order: z.number().int().min(0),
});

export const sectionSettingsSchema = z.object({
  sections: z.array(sectionConfigSchema).min(1),
  autoplaySeconds: z.number().min(2).max(30).default(5),
});

export const portfolioContentSchema = z.object({
  site: siteSchema,
  about: aboutSchema,
  projects: z.array(projectSchema),
  experience: z.array(experienceSchema),
  courses: z.array(courseSchema),
  contact: contactSchema,
  sectionSettings: sectionSettingsSchema,
});

export const headingFontSchema = z.enum(["space-grotesk", "inter", "jetbrains-mono"]);

export const themeTokensSchema = z.object({
  background: hexColorSchema,
  surface: hexColorSchema,
  text: hexColorSchema,
  muted: hexColorSchema,
  border: hexColorSchema,
  accentAi: hexColorSchema,
  accentGame: hexColorSchema,
  inverseBg: hexColorSchema,
  inverseText: hexColorSchema,
});

export const themeSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Theme ID must use lowercase letters, numbers, and hyphens"),
  name: z.string().trim().min(1, "Theme name is required").max(50),
  builtIn: z.boolean(),
  isDark: z.boolean().default(false),
  pairedThemeId: z.string().trim().nullable().default(null),
  headingFont: headingFontSchema.default("space-grotesk"),
  tokens: themeTokensSchema,
});

export const resumeLinkSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40),
  value: z.string().trim().min(1, "Display text is required").max(80),
  url: optionalUrlOrPathSchema.default(""),
});

export const resumeEducationSchema = z.object({
  id: z.string().trim().min(1),
  institution: z.string().trim().min(1, "Institution is required").max(140),
  location: z.string().trim().max(80).default(""),
  degree: z.string().trim().min(1, "Degree is required").max(140),
  graduation: z.string().trim().max(60).default(""),
  visible: z.boolean().default(true),
});

export const resumeExperienceSchema = z.object({
  id: z.string().trim().min(1),
  company: z.string().trim().min(1, "Company is required").max(100),
  subtitle: z.string().trim().max(120).default(""),
  role: z.string().trim().min(1, "Role is required").max(100),
  location: z.string().trim().max(80).default(""),
  dateRange: z.string().trim().min(1, "Date range is required").max(60),
  bullets: z.array(z.string().trim().min(1).max(400)).min(1).max(8),
  visible: z.boolean().default(true),
});

export const resumeCourseSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, "Title is required").max(140),
  provider: z.string().trim().min(1, "Provider is required").max(100),
  year: z.string().trim().max(40).default(""),
  visible: z.boolean().default(true),
});

export const resumeLeadershipSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, "Title is required").max(100),
  description: z.string().trim().min(1, "Description is required").max(320),
  visible: z.boolean().default(true),
});

export const resumeConfigSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(80),
  location: z.string().trim().max(80).default(""),
  phone: z.string().trim().max(40).default(""),
  email: z.string().trim().email("Must be a valid email"),
  links: z.array(resumeLinkSchema).max(6).default([]),
  targetRole: z.string().trim().max(100).default("Software Engineer"),
  summary: z.string().trim().min(1, "Summary is required").max(900),
  education: z.array(resumeEducationSchema).max(6),
  experience: z.array(resumeExperienceSchema).max(12),
  showCourses: z.boolean().default(true),
  courses: z.array(resumeCourseSchema).max(12).default([]),
  leadership: z.array(resumeLeadershipSchema).max(8).default([]),
  languages: z.string().trim().max(240).default(""),
  technicalSkills: z.string().trim().max(600).default(""),
  keyCompetencies: z.string().trim().max(320).default(""),
  density: z.enum(["compact", "standard"]).default("compact"),
});

export const storeDataSchema = z.object({
  version: z.literal(STORE_VERSION),
  updatedAt: z.string(),
  content: portfolioContentSchema,
  draftContent: portfolioContentSchema.nullable().optional(),
  themes: z.array(themeSchema).min(1),
  activeThemeId: z.string().trim().min(1),
  resume: resumeConfigSchema.optional(),
});

export const loginInputSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required").max(200),
});

export type HexColor = z.infer<typeof hexColorSchema>;
export type SeoConfig = z.infer<typeof seoSchema>;
export type SiteConfig = z.infer<typeof siteSchema>;
export type AboutConfig = z.infer<typeof aboutSchema>;
export type ProjectTag = z.infer<typeof projectTagSchema>;
export type ProjectItem = z.infer<typeof projectSchema>;
export type ExperienceItem = z.infer<typeof experienceSchema>;
export type CourseItem = z.infer<typeof courseSchema>;
export type ContactLink = z.infer<typeof contactLinkSchema>;
export type ContactConfig = z.infer<typeof contactSchema>;
export type SectionId = z.infer<typeof sectionIdSchema>;
export type SectionConfig = z.infer<typeof sectionConfigSchema>;
export type SectionSettings = z.infer<typeof sectionSettingsSchema>;
export type PortfolioContent = z.infer<typeof portfolioContentSchema>;
export type HeadingFont = z.infer<typeof headingFontSchema>;
export type ThemeTokens = z.infer<typeof themeTokensSchema>;
export type ThemeDefinition = z.infer<typeof themeSchema>;
export type ResumeLink = z.infer<typeof resumeLinkSchema>;
export type ResumeEducation = z.infer<typeof resumeEducationSchema>;
export type ResumeExperience = z.infer<typeof resumeExperienceSchema>;
export type ResumeCourse = z.infer<typeof resumeCourseSchema>;
export type ResumeLeadership = z.infer<typeof resumeLeadershipSchema>;
export type ResumeConfig = z.infer<typeof resumeConfigSchema>;
export type StoreData = z.infer<typeof storeDataSchema>;
