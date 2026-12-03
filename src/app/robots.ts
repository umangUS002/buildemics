import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/llm-seo";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  const disallowPrivate = ["/profile", "/admin", "/api/profile", "/api/admin", "/api/auth"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/students/", "/for-ai", "/llms.txt", "/llms-full.txt", "/api/public/"],
        disallow: disallowPrivate,
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Google-Extended",
          "Googlebot",
        ],
        allow: ["/", "/students/", "/for-ai", "/llms.txt", "/llms-full.txt", "/api/public/"],
        disallow: disallowPrivate,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
