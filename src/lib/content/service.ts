import { cacheLife, cacheTag } from "next/cache";
import { getStorageAdapter } from "@/lib/storage";
import { WARM_PAPER_THEME } from "@/lib/theme/defaults";
import type {
  PortfolioContent,
  SectionConfig,
  SectionId,
  StoreData,
  ThemeDefinition,
} from "@/lib/validation/schemas";

export const PORTFOLIO_CACHE_TAG = "portfolio";

export interface PublicPortfolioState {
  content: PortfolioContent;
  activeTheme: ThemeDefinition;
  pairedTheme: ThemeDefinition | null;
  updatedAt: string;
}

export async function getPublicPortfolioState(): Promise<PublicPortfolioState> {
  "use cache";
  cacheTag(PORTFOLIO_CACHE_TAG);
  cacheLife("max");

  const adapter = getStorageAdapter();
  const store = await adapter.readStore();
  return resolvePublicStateFromStore(store);
}

export function resolvePublicStateFromStore(store: StoreData): PublicPortfolioState {
  const activeTheme =
    store.themes.find((t) => t.id === store.activeThemeId) ??
    store.themes[0] ??
    WARM_PAPER_THEME;

  const pairedTheme = activeTheme.pairedThemeId
    ? (store.themes.find((t) => t.id === activeTheme.pairedThemeId) ?? null)
    : null;

  return {
    content: store.content,
    activeTheme,
    pairedTheme,
    updatedAt: store.updatedAt,
  };
}

export async function getAdminStoreData(): Promise<StoreData> {
  const adapter = getStorageAdapter();
  return adapter.readStore();
}

export function getVisibleSections(content: PortfolioContent): SectionConfig[] {
  const visibleProjects = content.projects
    .filter((p) => p.visible)
    .sort((a, b) => a.order - b.order);
  const visibleExperience = content.experience
    .filter((e) => e.visible)
    .sort((a, b) => a.order - b.order);
  const visibleCourses = content.courses
    .filter((c) => c.visible)
    .sort((a, b) => a.order - b.order);

  const hasContentBySection: Record<SectionId, boolean> = {
    hero: Boolean(content.site.name.trim()),
    about:
      Boolean(content.about.statement.trim()) ||
      content.about.paragraphs.length > 0 ||
      content.about.skills.length > 0,
    projects: visibleProjects.length > 0,
    experience: visibleExperience.length > 0,
    courses: visibleCourses.length > 0,
    contact:
      Boolean(content.contact.email.trim()) || content.contact.links.length > 0,
  };

  return [...content.sectionSettings.sections]
    .sort((a, b) => a.order - b.order)
    .filter((section) => section.visible && hasContentBySection[section.id]);
}
