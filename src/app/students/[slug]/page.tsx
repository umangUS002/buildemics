import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Link2,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getPublicProfileBySlug } from "@/lib/directory-service";
import { buildPersonJsonLd, getSiteUrl } from "@/lib/llm-seo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProfileActions } from "@/components/ProfileActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getPublicProfileBySlug(slug);
  if (!profile) {
    return {
      title: "Student Profile Unavailable",
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}/students/${profile.slug}`;
  const title = `${profile.fullName}${
    profile.isBuildemicsResearcher ? " · Buildemics Researcher" : ""
  }`;
  const description = `${profile.headline} — ${profile.bio}`.slice(0, 160);

  return {
    title,
    description,
    alternates: {
      canonical,
      types: {
        "text/markdown": `${siteUrl}/students/${profile.slug}.md`,
        "application/json": `${siteUrl}/students/${profile.slug}/data.json`,
      },
    },
    openGraph: {
      type: "profile",
      url: canonical,
      title,
      description,
      firstName: profile.fullName.split(" ")[0],
      lastName: profile.fullName.split(" ").slice(1).join(" ") || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, profile] = await Promise.all([
    getSessionUser(),
    getPublicProfileBySlug(slug),
  ]);

  if (!profile) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/students/${profile.slug}`;
  const jsonLd = buildPersonJsonLd(profile);

  return (
    <div className="min-h-screen flex flex-col bg-chalk dark:bg-[#0e1017] transition-colors">
      {/* Structured schema.org Person JSON-LD for Google, ChatGPT & Perplexity */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar user={user} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 dark:text-slate-300 hover:text-spark dark:hover:text-lilac transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Student Directory</span>
          </Link>

          <span className="text-xs text-ink/50 dark:text-slate-400">
            Updated {new Date(profile.updatedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>

        {/* Hero Profile Card */}
        <article className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-sm overflow-hidden mb-6">
          {profile.isBuildemicsResearcher && (
            <div className="h-2 w-full buildemics-gradient" />
          )}

          <div className="p-6 sm:p-9">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5 mb-6">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center font-bold text-xl sm:text-2xl shrink-0 ${
                  profile.isBuildemicsResearcher
                    ? "buildemics-gradient text-white shadow-md"
                    : "bg-lavender text-spark border border-lilac/50"
                }`}
                aria-hidden="true"
              >
                {getInitials(profile.fullName)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  {profile.isBuildemicsResearcher && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-lavender text-spark border border-lilac/60">
                      <Sparkles className="w-3.5 h-3.5" />
                      Buildemics Researcher
                    </span>
                  )}
                  {profile.subjects.map((subj) => (
                    <span
                      key={subj}
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-chalk text-ink/75 border border-slate-200"
                    >
                      {subj}
                    </span>
                  ))}
                </div>

                <h1 className="text-2xl sm:text-4xl font-bold text-ink dark:text-white tracking-tight mb-2">
                  {profile.fullName}
                </h1>

                <p className="text-base sm:text-lg font-medium text-ink/85 dark:text-slate-200 leading-snug mb-3">
                  {profile.headline}
                </p>

                <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink/65 dark:text-slate-400">
                  {profile.grade && (
                    <div className="inline-flex items-center gap-1.5">
                      <dt className="sr-only">Grade</dt>
                      <GraduationCap className="w-4 h-4 text-spark" />
                      <dd className="font-medium text-ink/80">
                        Grade {profile.grade}
                      </dd>
                    </div>
                  )}
                  {profile.school && (
                    <div className="inline-flex items-center gap-1.5">
                      <dt className="sr-only">School</dt>
                      <BookOpen className="w-4 h-4 text-spark" />
                      <dd>{profile.school}</dd>
                    </div>
                  )}
                  {profile.location && (
                    <div className="inline-flex items-center gap-1.5">
                      <dt className="sr-only">Location</dt>
                      <MapPin className="w-4 h-4 text-spark" />
                      <dd>{profile.location}</dd>
                    </div>
                  )}
                  {profile.email && (
                    <div className="inline-flex items-center gap-1.5">
                      <dt className="sr-only">Email</dt>
                      <Mail className="w-4 h-4 text-spark" />
                      <dd>
                        <a
                          href={`mailto:${profile.email}`}
                          className="text-spark hover:underline"
                        >
                          {profile.email}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            {/* Mentorship Highlight Banner for Buildemics Researchers */}
            {profile.isBuildemicsResearcher && (
              <div className="mb-6 p-4 rounded-2xl bg-lavender/80 border border-lilac/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-spark shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Completed Buildemics 1-on-1 Research Programme
                    </p>
                    <p className="text-xs sm:text-sm text-ink/70">
                      {[
                        profile.researchProgramCohort,
                        profile.mentorName
                          ? `Mentored by ${profile.mentorName}`
                          : null,
                        profile.mentorTopic
                          ? `Topic: ${profile.mentorTopic}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Bio / Research Summary */}
            <section aria-labelledby="about-heading" className="mb-6">
              <h2
                id="about-heading"
                className="text-xs font-semibold uppercase tracking-wider text-ink/50 mb-2"
              >
                About & Research Focus
              </h2>
              <p className="text-sm sm:text-base text-ink/80 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {profile.bio}
              </p>
            </section>

            {/* Share, Cite & Machine-Readable Actions */}
            <div className="pt-5 border-t border-slate-100">
              <ProfileActions
                slug={profile.slug}
                fullName={profile.fullName}
                headline={profile.headline}
                canonicalUrl={canonicalUrl}
                jsonLd={jsonLd}
              />
            </div>
          </div>
        </article>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Projects Column */}
          <section
            aria-labelledby="projects-heading"
            className="lg:col-span-2 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2
                id="projects-heading"
                className="text-lg font-bold text-ink dark:text-white flex items-center gap-2"
              >
                <FolderGit2 className="w-5 h-5 text-spark dark:text-lilac" />
                <span>Research & Projects ({profile.projects.length})</span>
              </h2>
            </div>

            {profile.projects.length === 0 ? (
              <div className="bg-white dark:bg-[#161923] rounded-2xl border border-slate-200 dark:border-white/10 p-6 text-sm text-ink/60 dark:text-slate-400">
                No public projects listed yet.
              </div>
            ) : (
              profile.projects.map((project, index) => (
                <article
                  key={project.id || `${project.title}-${index}`}
                  className="bg-white dark:bg-[#161923] rounded-2xl border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-ink dark:text-white">
                        {project.title}
                      </h3>
                      {project.isBuildemicsProject && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-lavender dark:bg-[#231942] text-spark dark:text-lilac border border-lilac/40">
                          Buildemics Mentored
                        </span>
                      )}
                    </div>
                    {project.year && (
                      <span className="text-xs font-medium text-ink/50 dark:text-slate-400 bg-chalk dark:bg-white/5 px-2.5 py-1 rounded-full">
                        {project.year}
                      </span>
                    )}
                  </div>

                  {project.role && (
                    <p className="text-xs font-semibold text-spark dark:text-lilac mb-2">
                      {project.role}
                    </p>
                  )}

                  <p className="text-sm text-ink/80 dark:text-slate-300 leading-relaxed mb-3">
                    {project.summary}
                  </p>

                  {project.outcomes && (
                    <div className="mb-3 p-3 rounded-xl bg-chalk/90 dark:bg-[#0e1017] border border-slate-200/70 dark:border-white/10 text-xs sm:text-sm text-ink/85 dark:text-slate-200">
                      <span className="font-semibold text-spark dark:text-lilac">
                        Key outcome:{" "}
                      </span>
                      {project.outcomes}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-ink/75"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-spark hover:text-deep hover:underline"
                      >
                        <span>Inspect resource</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              ))
            )}
          </section>

          {/* Sidebar: Skills & Links */}
          <aside className="space-y-6">
            <section
              aria-labelledby="skills-heading"
              className="bg-white dark:bg-[#161923] rounded-2xl border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 shadow-xs"
            >
              <h2
                id="skills-heading"
                className="text-sm font-bold text-ink dark:text-white uppercase tracking-wider mb-3"
              >
                Skills & Tools
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <Link
                    key={skill}
                    href={`/?skill=${encodeURIComponent(skill)}`}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-chalk dark:bg-white/5 text-ink dark:text-slate-200 hover:bg-lavender dark:hover:bg-spark/30 hover:text-spark dark:hover:text-lilac border border-slate-200/80 dark:border-white/10 transition-colors"
                  >
                    {skill}
                  </Link>
                ))}
              </div>
            </section>

            {profile.links.length > 0 && (
              <section
                aria-labelledby="links-heading"
                className="bg-white dark:bg-[#161923] rounded-2xl border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 shadow-xs"
              >
                <h2
                  id="links-heading"
                  className="text-sm font-bold text-ink dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5"
                >
                  <Link2 className="w-4 h-4 text-spark dark:text-lilac" />
                  <span>Verified Links</span>
                </h2>
                <ul className="space-y-2">
                  {profile.links.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-chalk/70 dark:bg-white/5 hover:bg-lavender dark:hover:bg-spark/30 text-sm font-medium text-ink dark:text-slate-200 hover:text-spark dark:hover:text-lilac transition-colors"
                      >
                        <span className="truncate">{link.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
