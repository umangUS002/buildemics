import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPrivateProfileByUserId } from "@/lib/directory-service";
import { toSlug } from "@/lib/privacy";

const ConsentSchema = z.object({
  isPublicConsent: z.boolean().optional(),
  showSchool: z.boolean().optional(),
  showGrade: z.boolean().optional(),
  showEmail: z.boolean().optional(),
  showLinks: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = ConsentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid consent update payload" },
        { status: 400 }
      );
    }

    const existing = await prisma.studentProfile.findUnique({
      where: { userId: user.userId },
    });

    if (!existing) {
      // Create a minimal private starter profile if toggled before first save
      const baseSlug = toSlug(user.name || user.email.split("@")[0]);
      await prisma.studentProfile.create({
        data: {
          userId: user.userId,
          slug: `${baseSlug}-${Date.now().toString(36)}`,
          fullName: user.name,
          headline: "Student builder & researcher at Buildemics",
          bio: `${user.name} is preparing their student research profile on Buildemics.`,
          isPublicConsent: parsed.data.isPublicConsent ?? false,
          consentGivenAt: parsed.data.isPublicConsent ? new Date() : null,
          showSchool: parsed.data.showSchool ?? true,
          showGrade: parsed.data.showGrade ?? true,
          showEmail: parsed.data.showEmail ?? false,
          showLinks: parsed.data.showLinks ?? true,
        },
      });
    } else {
      const nextConsent =
        parsed.data.isPublicConsent !== undefined
          ? parsed.data.isPublicConsent
          : existing.isPublicConsent;

      await prisma.studentProfile.update({
        where: { id: existing.id },
        data: {
          isPublicConsent: nextConsent,
          consentGivenAt: nextConsent
            ? existing.consentGivenAt ?? new Date()
            : null,
          showSchool: parsed.data.showSchool ?? existing.showSchool,
          showGrade: parsed.data.showGrade ?? existing.showGrade,
          showEmail: parsed.data.showEmail ?? existing.showEmail,
          showLinks: parsed.data.showLinks ?? existing.showLinks,
        },
      });
    }

    const updated = await getPrivateProfileByUserId(user.userId);
    revalidatePath("/");
    if (updated?.slug) {
      revalidatePath(`/students/${updated.slug}`);
    }
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("Consent update error:", err);
    return NextResponse.json(
      { error: "Failed to update consent preferences." },
      { status: 500 }
    );
  }
}
