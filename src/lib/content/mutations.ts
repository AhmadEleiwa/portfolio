import { revalidatePath, revalidateTag } from "next/cache";
import { getStorageAdapter } from "@/lib/storage";
import {
  portfolioContentSchema,
  resumeConfigSchema,
  themeSchema,
  type PortfolioContent,
  type ResumeConfig,
  type StoreData,
  type ThemeDefinition,
} from "@/lib/validation/schemas";
import { PORTFOLIO_CACHE_TAG } from "./service";

export function revalidatePortfolio(): void {
  revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
}

export async function saveDraftContent(draft: PortfolioContent): Promise<StoreData> {
  const validated = portfolioContentSchema.parse(draft);
  const adapter = getStorageAdapter();
  const current = await adapter.readStore();
  const next: StoreData = {
    ...current,
    draftContent: validated,
  };
  await adapter.writeStore(next);
  return next;
}

export async function discardDraftContent(): Promise<StoreData> {
  const adapter = getStorageAdapter();
  const current = await adapter.readStore();
  const next: StoreData = {
    ...current,
    draftContent: null,
  };
  await adapter.writeStore(next);
  return next;
}

export async function publishPortfolioContent(
  content: PortfolioContent
): Promise<StoreData> {
  const validated = portfolioContentSchema.parse(content);
  const adapter = getStorageAdapter();
  const current = await adapter.readStore();
  const next: StoreData = {
    ...current,
    updatedAt: new Date().toISOString(),
    content: validated,
    draftContent: null,
  };
  await adapter.writeStore(next);
  revalidatePortfolio();
  return next;
}

export async function updateThemesAndActive(
  themes: ThemeDefinition[],
  activeThemeId: string
): Promise<StoreData> {
  const validatedThemes = themeSchema.array().min(1).parse(themes);
  if (!validatedThemes.some((t) => t.id === activeThemeId)) {
    throw new Error("Active theme must exist in themes list.");
  }

  const adapter = getStorageAdapter();
  const current = await adapter.readStore();
  const next: StoreData = {
    ...current,
    updatedAt: new Date().toISOString(),
    themes: validatedThemes,
    activeThemeId,
  };
  await adapter.writeStore(next);
  revalidatePortfolio();
  return next;
}

export async function updateResumeConfig(resume: ResumeConfig): Promise<StoreData> {
  const validated = resumeConfigSchema.parse(resume);
  const adapter = getStorageAdapter();
  const current = await adapter.readStore();
  const next: StoreData = {
    ...current,
    updatedAt: new Date().toISOString(),
    resume: validated,
  };
  await adapter.writeStore(next);
  revalidatePath("/resume");
  return next;
}
