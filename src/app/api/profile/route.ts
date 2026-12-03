import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ensureUniqueSlug,
  getPrivateProfileByUserId,
} from "@/lib/directory-service";
import { buildSearchDocument, isSafeHttpUrl, toSlug } from "@/lib/privacy";
import { generateTextEmbedding } from "@/lib/ai-extractor";

const LinkInputSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z
    .string()
    .trim()
    .refine((v) => isSafeHttpUrl(v), "Links must be valid http/https URLs"),
  kind: z
    .enum(["github", "scholar", "portfolio", "paper", "linkedin", "other"])
    .default("other"),
});

const ProjectInputSchema = z.object({
  title: z.string().trim().min(2, "Project title is required").max(160),
  summary: z.string().trim().min(5, "Project summary is required").max(1200),
  outcomes: z.string().trim().max(500).nullable().optional(),
  role: z.string().trim().max(120).nullable().optional(),
  year: z.string().trim().max(20).nullable().optional(),
  url: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(
      (v) => !v || isSafeHttpUrl(v),
      "Project URL must start with http:// or https://"
    ),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  isBuildemicsProject: z.boolean().default(false),
});

const SaveProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  slug: z.string().trim().max(64).optional(),
  school: z.string().trim().max(160).nullable().optional(),
  grade: z.number().int().min(6).max(12).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  headline: z.string().trim().min(5, "Headline is required").max(220),
  bio: z.string().trim().min(10, "Bio is required").max(1500),
  subjects: z.array(z.string().trim().min(1).max(60)).max(10).default([]),
  skills: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  links: z.array(LinkInputSchema).max(10).default([]),
  projects: z.array(ProjectInputSchema).max(12).default([]),
  isPublicConsent: z.boolean().default(false),
  showSchool: z.boolean().default(true),
  showGrade: z.boolean().default(true),
  showEmail: z.boolean().default(false),
  showLinks: z.boolean().default(true),
  rawResumeText: z.string().max(30000).nullable().optional(),
  rawProjectNotes: z.string().max(20000).nullable().optional(),
  aiExtractionSource: z.string().max(30).nullable().optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await getPrivateProfileByUserId(user.userId);
  return NextResponse.json({ user, profile });
}

export async function PUT(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = SaveProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.studentProfile.findUnique({
      where: { userId: user.userId },
      select: { id: true, slug: true, isPublicConsent: true, consentGivenAt: true },
    });

    const desiredSlug = toSlug(data.slug || data.fullName);
    const uniqueSlug = await ensureUniqueSlug(desiredSlug, existing?.id);

    const searchDocument = buildSearchDocument({
      fullName: data.fullName,
      headline: data.headline,
      bio: data.bio,
      school: data.school,
      grade: data.grade,
      subjects: data.subjects,
      skills: data.skills,
      projects: data.projects,
    });

    const embeddingVector = await generateTextEmbedding(searchDocument);

    const nextConsentAt = data.isPublicConsent
      ? existing?.consentGivenAt ?? new Date()
      : null;

    if (existing) {
      await prisma.$transaction([
        prisma.project.deleteMany({ where: { profileId: existing.id } }),
        prisma.studentProfile.update({
          where: { id: existing.id },
          data: {
            slug: uniqueSlug,
            fullName: data.fullName,
            school: data.school || null,
            grade: data.grade ?? null,
            location: data.location || null,
            headline: data.headline,
            bio: data.bio,
            subjects: data.subjects,
            skills: data.skills,
            links: data.links,
            isPublicConsent: data.isPublicConsent,
            consentGivenAt: nextConsentAt,
            showSchool: data.showSchool,
            showGrade: data.showGrade,
            showEmail: data.showEmail,
            showLinks: data.showLinks,
            rawResumeText: data.rawResumeText ?? undefined,
            rawProjectNotes: data.rawProjectNotes ?? undefined,
            aiExtractionSource: data.aiExtractionSource ?? undefined,
            searchDocument,
            embeddingVector,
            projects: {
              create: data.projects.map((p, idx) => ({
                title: p.title,
                summary: p.summary,
                outcomes: p.outcomes || null,
                role: p.role || null,
                year: p.year || null,
                url: p.url || null,
                tags: p.tags,
                isBuildemicsProject: p.isBuildemicsProject,
                sortOrder: idx,
              })),
            },
          },
        }),
      ]);
    } else {
      await prisma.studentProfile.create({
        data: {
          userId: user.userId,
          slug: uniqueSlug,
          fullName: data.fullName,
          school: data.school || null,
          grade: data.grade ?? null,
          location: data.location || null,
          headline: data.headline,
          bio: data.bio,
          subjects: data.subjects,
          skills: data.skills,
          links: data.links,
          isPublicConsent: data.isPublicConsent,
          consentGivenAt: nextConsentAt,
          showSchool: data.showSchool,
          showGrade: data.showGrade,
          showEmail: data.showEmail,
          showLinks: data.showLinks,
          rawResumeText: data.rawResumeText ?? null,
          rawProjectNotes: data.rawProjectNotes ?? null,
          aiExtractionSource: data.aiExtractionSource ?? "manual",
          searchDocument,
          embeddingVector,
          projects: {
            create: data.projects.map((p, idx) => ({
              title: p.title,
              summary: p.summary,
              outcomes: p.outcomes || null,
              role: p.role || null,
              year: p.year || null,
              url: p.url || null,
              tags: p.tags,
              isBuildemicsProject: p.isBuildemicsProject,
              sortOrder: idx,
            })),
          },
        },
      });
    }

    const updated = await getPrivateProfileByUserId(user.userId);
    revalidatePath("/");
    revalidatePath(`/students/${uniqueSlug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("Save profile error:", err);
    return NextResponse.json(
      { error: "Unable to save profile right now." },
      { status: 500 }
    );
  }
}
