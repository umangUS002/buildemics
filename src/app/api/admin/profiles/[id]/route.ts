import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const AdminUpdateSchema = z.object({
  isBuildemicsResearcher: z.boolean(),
  researchProgramCohort: z.string().trim().max(120).nullable().optional(),
  mentorName: z.string().trim().max(120).nullable().optional(),
  mentorTopic: z.string().trim().max(160).nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = AdminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload" },
      { status: 400 }
    );
  }

  const updated = await prisma.studentProfile.update({
    where: { id },
    data: {
      isBuildemicsResearcher: parsed.data.isBuildemicsResearcher,
      researchProgramCohort:
        parsed.data.researchProgramCohort ??
        (parsed.data.isBuildemicsResearcher
          ? "2026 · 10-Week PhD Mentorship"
          : null),
      mentorName: parsed.data.mentorName ?? null,
      mentorTopic: parsed.data.mentorTopic ?? null,
    },
  });

  revalidatePath("/");
  revalidatePath(`/students/${updated.slug}`);
  revalidatePath("/llms.txt");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ profile: updated });
}
