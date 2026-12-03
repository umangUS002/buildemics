import { getAllPublicProfiles } from "@/lib/directory-service";
import { buildLlmsTxt } from "@/lib/llm-seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const profiles = await getAllPublicProfiles();
  const body = buildLlmsTxt(profiles);

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
