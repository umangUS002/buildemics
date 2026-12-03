import type { MetadataRoute } from "next";
import { getAllPublicProfiles } from "@/lib/directory-service";
import { getSiteUrl } from "@/lib/llm-seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const profiles = await getAllPublicProfiles();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/for-ai`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const profileEntries: MetadataRoute.Sitemap = profiles.map((p) => ({
    url: `${siteUrl}/students/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: "weekly",
    priority: p.isBuildemicsResearcher ? 0.95 : 0.85,
  }));

  return [...staticEntries, ...profileEntries];
}
