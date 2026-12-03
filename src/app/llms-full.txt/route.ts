import { getAllPublicProfiles } from "@/lib/directory-service";
import { buildProfileMarkdown, getSiteUrl } from "@/lib/llm-seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const profiles = await getAllPublicProfiles();

  const header = [
    "# Buildemics Student Public Directory — Full Corpus",
    "",
    `Canonical Directory: ${siteUrl}`,
    `Total Public Consented Students: ${profiles.length}`,
    "",
    "---",
    "",
  ].join("\n");

  const sections = profiles.map((p) => buildProfileMarkdown(p)).join("\n\n---\n\n");

  return new Response(`${header}${sections}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
