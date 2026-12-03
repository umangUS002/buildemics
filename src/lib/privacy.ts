import type { Project, StudentProfile, User } from "@prisma/client";
import type {
  PrivateStudentProfile,
  ProjectDTO,
  PublicStudentProfile,
  StudentLink,
  StudentLinkKind,
} from "./types";

export type ProfileWithRelations = StudentProfile & {
  user: Pick<User, "id" | "email" | "name" | "role">;
  projects: Project[];
};

const VALID_LINK_KINDS = new Set<StudentLinkKind>([
  "github",
  "scholar",
  "portfolio",
  "paper",
  "linkedin",
  "other",
]);

export function parseLinks(raw: unknown): StudentLink[] {
  if (!Array.isArray(raw)) return [];
  const results: StudentLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const url = typeof obj.url === "string" ? obj.url.trim() : "";
    const label = typeof obj.label === "string" ? obj.label.trim() : "";
    if (!url || !isSafeHttpUrl(url)) continue;
    const kindRaw = typeof obj.kind === "string" ? obj.kind : "other";
    const kind: StudentLinkKind = VALID_LINK_KINDS.has(kindRaw as StudentLinkKind)
      ? (kindRaw as StudentLinkKind)
      : inferLinkKind(url);
    results.push({
      label: label || inferLinkLabel(kind, url),
      url,
      kind,
    });
  }
  return results;
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function inferLinkKind(url: string): StudentLinkKind {
  const lower = url.toLowerCase();
  if (lower.includes("github.com")) return "github";
  if (lower.includes("scholar.google")) return "scholar";
  if (lower.includes("linkedin.com")) return "linkedin";
  if (lower.includes("arxiv.org") || lower.endsWith(".pdf")) return "paper";
  return "portfolio";
}

function inferLinkLabel(kind: StudentLinkKind, url: string): string {
  switch (kind) {
    case "github":
      return "GitHub";
    case "scholar":
      return "Google Scholar";
    case "linkedin":
      return "LinkedIn";
    case "paper":
      return "Research Paper";
    case "portfolio":
      return "Portfolio";
    default: {
      try {
        return new URL(url).hostname.replace(/^www\./, "");
      } catch {
        return "Website";
      }
    }
  }
}

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64) || "student-profile";
}

function mapProjects(projects: Project[]): ProjectDTO[] {
  return [...projects]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => ({
      id: p.id,
      title: p.title,
      summary: p.summary,
      outcomes: p.outcomes,
      role: p.role,
      year: p.year,
      url: p.url && isSafeHttpUrl(p.url) ? p.url : null,
      tags: p.tags,
      isBuildemicsProject: p.isBuildemicsProject,
      sortOrder: p.sortOrder,
    }));
}

/**
 * Strictly enforces opt-in consent and per-field privacy flags on the server.
 * Any hidden field is stripped before entering HTML, JSON-LD, Markdown, API, or OG responses.
 */
export function serializePublicProfile(
  profile: ProfileWithRelations
): PublicStudentProfile | null {
  if (!profile.isPublicConsent) {
    return null;
  }

  return {
    id: profile.id,
    slug: profile.slug,
    fullName: profile.fullName,
    school: profile.showSchool ? profile.school : null,
    grade: profile.showGrade ? profile.grade : null,
    location: profile.location,
    email: profile.showEmail ? profile.user.email : null,
    headline: profile.headline,
    bio: profile.bio,
    subjects: profile.subjects,
    skills: profile.skills,
    links: profile.showLinks ? parseLinks(profile.links) : [],
    projects: mapProjects(profile.projects),
    isBuildemicsResearcher: profile.isBuildemicsResearcher,
    researchProgramCohort: profile.isBuildemicsResearcher
      ? profile.researchProgramCohort
      : null,
    mentorName: profile.isBuildemicsResearcher ? profile.mentorName : null,
    mentorTopic: profile.isBuildemicsResearcher ? profile.mentorTopic : null,
    updatedAt: profile.updatedAt.toISOString(),
  };
}

export function serializePrivateProfile(
  profile: ProfileWithRelations
): PrivateStudentProfile {
  return {
    id: profile.id,
    userId: profile.userId,
    userEmail: profile.user.email,
    slug: profile.slug,
    fullName: profile.fullName,
    school: profile.school,
    grade: profile.grade,
    location: profile.location,
    email: profile.showEmail ? profile.user.email : null,
    headline: profile.headline,
    bio: profile.bio,
    subjects: profile.subjects,
    skills: profile.skills,
    links: parseLinks(profile.links),
    projects: mapProjects(profile.projects),
    isBuildemicsResearcher: profile.isBuildemicsResearcher,
    researchProgramCohort: profile.researchProgramCohort,
    mentorName: profile.mentorName,
    mentorTopic: profile.mentorTopic,
    isPublicConsent: profile.isPublicConsent,
    consentGivenAt: profile.consentGivenAt
      ? profile.consentGivenAt.toISOString()
      : null,
    showSchool: profile.showSchool,
    showGrade: profile.showGrade,
    showEmail: profile.showEmail,
    showLinks: profile.showLinks,
    rawResumeText: profile.rawResumeText,
    rawProjectNotes: profile.rawProjectNotes,
    aiExtractionSource: profile.aiExtractionSource,
    updatedAt: profile.updatedAt.toISOString(),
  };
}

export function buildSearchDocument(input: {
  fullName: string;
  headline: string;
  bio: string;
  school?: string | null;
  grade?: number | null;
  subjects: string[];
  skills: string[];
  mentorTopic?: string | null;
  projects: Array<{
    title: string;
    summary: string;
    outcomes?: string | null;
    tags: string[];
  }>;
}): string {
  const parts: string[] = [
    input.fullName,
    input.headline,
    input.bio,
    input.school || "",
    input.grade ? `Grade ${input.grade}` : "",
    input.mentorTopic || "",
    ...input.subjects,
    ...input.skills,
    ...input.projects.flatMap((p) => [
      p.title,
      p.summary,
      p.outcomes || "",
      ...p.tags,
    ]),
  ];
  return parts.filter(Boolean).join(" \n ").trim();
}
