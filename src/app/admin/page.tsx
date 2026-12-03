import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "ADMIN") {
    redirect("/profile");
  }

  await ensureSeeded();

  const profiles = await prisma.studentProfile.findMany({
    include: {
      user: { select: { email: true } },
      _count: { select: { projects: true } },
    },
    orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
  });

  const rows = profiles.map((p) => ({
    id: p.id,
    slug: p.slug,
    fullName: p.fullName,
    email: p.user.email,
    school: p.school,
    grade: p.grade,
    isPublicConsent: p.isPublicConsent,
    isBuildemicsResearcher: p.isBuildemicsResearcher,
    researchProgramCohort: p.researchProgramCohort,
    mentorName: p.mentorName,
    mentorTopic: p.mentorTopic,
    projectCount: p._count.projects,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-chalk dark:bg-[#0e1017] transition-colors">
      <Navbar user={user} />
      <main className="flex-1">
        <AdminClient initialProfiles={rows} />
      </main>
      <Footer />
    </div>
  );
}
