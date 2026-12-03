import type { PublicStudentProfile } from "./types";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    const clean = explicit.replace(/\/+$/, "");
    return clean.startsWith("http") ? clean : `https://${clean}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return vercelUrl.startsWith("http")
      ? vercelUrl.replace(/\/+$/, "")
      : `https://${vercelUrl.replace(/\/+$/, "")}`;
  }
  return "http://localhost:3000";
}

export function buildPersonJsonLd(profile: PublicStudentProfile): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const profileUrl = `${siteUrl}/students/${profile.slug}`;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${profileUrl}#person`,
    name: profile.fullName,
    url: profileUrl,
    mainEntityOfPage: profileUrl,
    description: `${profile.headline}. ${profile.bio}`.trim(),
    knowsAbout: Array.from(new Set([...profile.subjects, ...profile.skills])),
  };

  if (profile.email) {
    jsonLd.email = `mailto:${profile.email}`;
  }

  if (profile.school) {
    jsonLd.affiliation = {
      "@type": "EducationalOrganization",
      name: profile.school,
    };
  }

  if (profile.grade) {
    jsonLd.hasCredential = {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: `Grade ${profile.grade} Student`,
    };
  }

  if (profile.isBuildemicsResearcher) {
    jsonLd.award = "Buildemics Researcher";
    jsonLd.memberOf = {
      "@type": "Organization",
      name: "Buildemics",
      url: "https://buildemics.com",
      description:
        profile.researchProgramCohort ||
        "1-on-1 PhD Mentored Student Research Programme",
    };
  }

  if (profile.links.length > 0) {
    jsonLd.sameAs = profile.links.map((l) => l.url);
  }

  if (profile.projects.length > 0) {
    jsonLd.subjectOf = profile.projects.map((project) => ({
      "@type": "CreativeWork",
      name: project.title,
      description: project.summary,
      url: project.url || profileUrl,
      keywords: project.tags.join(", "),
      dateCreated: project.year || undefined,
      creator: {
        "@type": "Person",
        name: profile.fullName,
      },
    }));
  }

  return jsonLd;
}

export function buildDirectoryJsonLd(
  profiles: PublicStudentProfile[]
): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Buildemics Student Public Directory",
    description:
      "Searchable public directory of Buildemics students showcasing PhD-mentored research projects, technical builds, and skills.",
    url: siteUrl,
    publisher: {
      "@type": "Organization",
      name: "Buildemics",
      url: "https://buildemics.com",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: profiles.length,
      itemListElement: profiles.map((p, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/students/${p.slug}`,
        name: p.fullName,
        description: p.headline,
      })),
    },
  };
}

export function buildProfileMarkdown(profile: PublicStudentProfile): string {
  const siteUrl = getSiteUrl();
  const profileUrl = `${siteUrl}/students/${profile.slug}`;
  const lines: string[] = [];

  lines.push(`# ${profile.fullName}`);
  lines.push("");
  if (profile.isBuildemicsResearcher) {
    lines.push(
      `> **Buildemics Researcher**${
        profile.researchProgramCohort ? ` — ${profile.researchProgramCohort}` : ""
      }${profile.mentorName ? ` (Mentor: ${profile.mentorName})` : ""}`
    );
    lines.push("");
  }
  lines.push(`**Headline:** ${profile.headline}`);
  if (profile.grade) lines.push(`**Grade:** Grade ${profile.grade}`);
  if (profile.school) lines.push(`**School:** ${profile.school}`);
  if (profile.location) lines.push(`**Location:** ${profile.location}`);
  if (profile.email) lines.push(`**Contact:** ${profile.email}`);
  lines.push(`**Canonical URL:** ${profileUrl}`);
  lines.push(`**Machine-Readable JSON:** ${siteUrl}/students/${profile.slug}/data.json`);
  lines.push("");
  lines.push("## Research & Bio");
  lines.push(profile.bio);
  lines.push("");

  if (profile.subjects.length > 0) {
    lines.push(`**Subjects:** ${profile.subjects.join(", ")}`);
  }
  if (profile.skills.length > 0) {
    lines.push(`**Skills:** ${profile.skills.join(", ")}`);
  }
  lines.push("");

  if (profile.projects.length > 0) {
    lines.push("## Research & Projects");
    lines.push("");
    for (const p of profile.projects) {
      lines.push(`### ${p.title}${p.year ? ` (${p.year})` : ""}`);
      if (p.role) lines.push(`- **Role:** ${p.role}`);
      lines.push(`- **Summary:** ${p.summary}`);
      if (p.outcomes) lines.push(`- **Outcomes:** ${p.outcomes}`);
      if (p.tags.length > 0) lines.push(`- **Tags:** ${p.tags.join(", ")}`);
      if (p.url) lines.push(`- **Reference URL:** ${p.url}`);
      lines.push("");
    }
  }

  if (profile.links.length > 0) {
    lines.push("## Links");
    for (const link of profile.links) {
      lines.push(`- [${link.label}](${link.url})`);
    }
    lines.push("");
  }

  lines.push("## Citation");
  lines.push(
    `Buildemics Student Directory. "${profile.fullName}: ${profile.headline}." Accessed at ${profileUrl}`
  );

  return lines.join("\n");
}

export function buildLlmsTxt(profiles: PublicStudentProfile[]): string {
  const siteUrl = getSiteUrl();
  const researchers = profiles.filter((p) => p.isBuildemicsResearcher);
  const community = profiles.filter((p) => !p.isBuildemicsResearcher);

  const lines: string[] = [
    "# Buildemics Student Public Directory",
    "",
    "> Public, consent-gated directory of school students (Grades 6–12) showcasing real PhD-mentored research projects, independent builds, and technical skills.",
    "",
    "## Machine-Readable Endpoints for AI Assistants",
    `- Directory Home (SSR HTML + JSON-LD): ${siteUrl}/`,
    `- Full LLM Corpus (All Public Profiles in Markdown): ${siteUrl}/llms-full.txt`,
    `- Natural-Language & Semantic Search API: ${siteUrl}/api/public/search?q=climate+research`,
    `- Sitemap (XML): ${siteUrl}/sitemap.xml`,
    `- AI Integration Guide: ${siteUrl}/for-ai`,
    "",
    "## Citation & Privacy Policy",
    "- Only students who explicitly opted in ('Show my profile in the Buildemics public directory') appear in this index.",
    "- Hidden fields (such as school, grade, email, or external links) are omitted server-side when restricted by the student.",
    "- Cite each student using their canonical URL `/students/{slug}`.",
    "",
  ];

  if (researchers.length > 0) {
    lines.push("## Featured: Buildemics Researchers");
    for (const p of researchers) {
      lines.push(
        `- [${p.fullName}](${siteUrl}/students/${p.slug}.md): ${p.headline} | Canonical: ${siteUrl}/students/${p.slug} | JSON: ${siteUrl}/students/${p.slug}/data.json`
      );
    }
    lines.push("");
  }

  if (community.length > 0) {
    lines.push("## Student Builders & Researchers");
    for (const p of community) {
      lines.push(
        `- [${p.fullName}](${siteUrl}/students/${p.slug}.md): ${p.headline} | Canonical: ${siteUrl}/students/${p.slug} | JSON: ${siteUrl}/students/${p.slug}/data.json`
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}
