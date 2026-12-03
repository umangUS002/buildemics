import { prisma } from "./prisma";
import { serializePrivateProfile, serializePublicProfile } from "./privacy";
import { ensureSeeded } from "./seed-data";
import { searchAndRankProfiles, type SearchFilters } from "./semantic-search";
import { generateTextEmbedding } from "./ai-extractor";
import type { PrivateStudentProfile, PublicStudentProfile } from "./types";

export async function getAllPublicProfiles(): Promise<PublicStudentProfile[]> {
  await ensureSeeded();

  const rows = await prisma.studentProfile.findMany({
    where: { isPublicConsent: true },
    include: {
      user: { select: { id: true, email: true, name: true, role: true } },
      projects: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
  });

  return rows
    .map((row) => serializePublicProfile(row))
    .filter((p): p is PublicStudentProfile => p !== null);
}

export async function searchPublicDirectory(
  filters: SearchFilters
): Promise<{
  profiles: PublicStudentProfile[];
  facets: {
    subjects: string[];
    skills: string[];
    grades: number[];
    totalPublic: number;
    researchersCount: number;
  };
}> {
  await ensureSeeded();

  const rows = await prisma.studentProfile.findMany({
    where: { isPublicConsent: true },
    include: {
      user: { select: { id: true, email: true, name: true, role: true } },
      projects: { orderBy: { sortOrder: "asc" } },
    },
  });

  const searchableRecords = rows
    .map((row) => {
      const serialized = serializePublicProfile(row);
      if (!serialized) return null;
      return {
        profile: serialized,
        embeddingVector: row.embeddingVector,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  let queryEmbedding: number[] | null = null;
  const hasStoredEmbeddings = searchableRecords.some(
    (r) => r.embeddingVector.length > 0
  );
  if (filters.query && filters.query.trim().length > 2 && hasStoredEmbeddings) {
    queryEmbedding = await generateTextEmbedding(filters.query);
  }

  const profiles = searchAndRankProfiles(
    searchableRecords,
    filters,
    queryEmbedding
  );

  // Build facets from all consented profiles
  const subjectSet = new Set<string>();
  const skillCount = new Map<string, number>();
  const gradeSet = new Set<number>();
  let researchersCount = 0;

  for (const { profile } of searchableRecords) {
    if (profile.isBuildemicsResearcher) researchersCount++;
    if (profile.grade) gradeSet.add(profile.grade);
    for (const s of profile.subjects) subjectSet.add(s);
    for (const sk of profile.skills) {
      skillCount.set(sk, (skillCount.get(sk) ?? 0) + 1);
    }
  }

  const topSkills = Array.from(skillCount.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 18)
    .map(([skill]) => skill);

  return {
    profiles,
    facets: {
      subjects: Array.from(subjectSet).sort(),
      skills: topSkills,
      grades: Array.from(gradeSet).sort((a, b) => a - b),
      totalPublic: searchableRecords.length,
      researchersCount,
    },
  };
}

export async function getPublicProfileBySlug(
  slug: string
): Promise<PublicStudentProfile | null> {
  await ensureSeeded();

  const row = await prisma.studentProfile.findUnique({
    where: { slug },
    include: {
      user: { select: { id: true, email: true, name: true, role: true } },
      projects: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!row) return null;
  return serializePublicProfile(row);
}

export async function getPrivateProfileByUserId(
  userId: string
): Promise<PrivateStudentProfile | null> {
  const row = await prisma.studentProfile.findUnique({
    where: { userId },
    include: {
      user: { select: { id: true, email: true, name: true, role: true } },
      projects: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!row) return null;
  return serializePrivateProfile(row);
}

export async function ensureUniqueSlug(
  baseSlug: string,
  excludeProfileId?: string
): Promise<string> {
  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const existing = await prisma.studentProfile.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeProfileId) {
      return candidate;
    }
    candidate = `${baseSlug}-${counter}`;
    counter++;
  }
}
