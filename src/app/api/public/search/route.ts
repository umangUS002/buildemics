import { NextResponse } from "next/server";
import { searchPublicDirectory } from "@/lib/directory-service";
import { getSiteUrl } from "@/lib/llm-seo";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || undefined;
  const gradeRaw = searchParams.get("grade");
  const grade =
    gradeRaw && !Number.isNaN(Number(gradeRaw)) ? Number(gradeRaw) : null;
  const subject = searchParams.get("subject") || undefined;
  const skill = searchParams.get("skill") || undefined;
  const researchersOnly = searchParams.get("researchersOnly") === "true";

  const { profiles, facets } = await searchPublicDirectory({
    query: q,
    grade,
    subject,
    skill,
    researchersOnly,
  });

  const siteUrl = getSiteUrl();

  return NextResponse.json(
    {
      query: q ?? null,
      count: profiles.length,
      facets,
      results: profiles.map((p) => ({
        ...p,
        canonicalUrl: `${siteUrl}/students/${p.slug}`,
        markdownUrl: `${siteUrl}/students/${p.slug}.md`,
        jsonUrl: `${siteUrl}/students/${p.slug}/data.json`,
      })),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    }
  );
}
