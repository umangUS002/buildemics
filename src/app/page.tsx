import { getSessionUser } from "@/lib/auth";
import { searchPublicDirectory } from "@/lib/directory-service";
import { buildDirectoryJsonLd } from "@/lib/llm-seo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DirectoryClient } from "@/components/DirectoryClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, directoryData] = await Promise.all([
    getSessionUser(),
    searchPublicDirectory({}),
  ]);

  const jsonLd = buildDirectoryJsonLd(directoryData.profiles);

  return (
    <div className="min-h-screen flex flex-col bg-chalk dark:bg-[#0e1017] transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar user={user} />

      <main className="flex-1">
        <DirectoryClient
          user={user}
          initialProfiles={directoryData.profiles}
          facets={directoryData.facets}
        />
      </main>

      <Footer />
    </div>
  );
}
