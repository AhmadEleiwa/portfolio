import type { MetadataRoute } from "next";
import { getPublicPortfolioState } from "@/lib/content/service";

function getSiteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    return raw.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { updatedAt } = await getPublicPortfolioState();
  const origin = getSiteOrigin();

  return [
    {
      url: `${origin}/`,
      lastModified: updatedAt,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
