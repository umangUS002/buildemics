import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  await ensureSeeded();

  const profiles = await prisma.studentProfile.findMany({
    include: {
      user: { select: { email: true, name: true } },
      _count: { select: { projects: true } },
    },
    orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({
    profiles: profiles.map((p) => ({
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
      updatedAt: p.updatedAt.toISOString(),
    })),
  });
}
