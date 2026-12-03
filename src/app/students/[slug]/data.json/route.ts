import { NextResponse } from "next/server";
import { getPublicProfileBySlug } from "@/lib/directory-service";
import { buildPersonJsonLd, getSiteUrl } from "@/lib/llm-seo";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const profile = await getPublicProfileBySlug(slug);

  if (!profile) {
    return NextResponse.json(
      { error: "Profile not found or not publicly shared." },
      { status: 404 }
    );
  }

  const siteUrl = getSiteUrl();

  return NextResponse.json(
    {
      canonicalUrl: `${siteUrl}/students/${profile.slug}`,
      markdownUrl: `${siteUrl}/students/${profile.slug}.md`,
      profile,
      jsonLd: buildPersonJsonLd(profile),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    }
  );
}
