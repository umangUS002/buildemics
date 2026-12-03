"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Globe,
  GraduationCap,
  Link2,
  Loader2,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import type {
  AIExtractedProfile,
  PrivateStudentProfile,
  ProjectDTO,
  StudentLink,
} from "@/lib/types";
import type { NavbarUser } from "./Navbar";

const SAMPLE_MESSY_RESUME = `AARAV MEHTA
Class 11 | Delhi Public School, Bangalore East | aarav.m26@gmail.com
github.com/aarav-climate-ai  |  https://github.com/aarav-mehta-dev

ABOUT ME / messy notes:
interested in climate tech + satellite vision + low cost sensors... did summer hackathon & school science fair

PROJECTS & RESEARCH
- Urban Tree Cooling Tracker: used Python, QGIS & Landsat thermal bands to map shade gaps near 18 bus stops in East Bengaluru. Built interactive map in React. Won Regional Science Inspire Award 2026. https://github.com/aarav-mehta-dev/shade-map
- AirSense IoT Node -- wired ESP32 + PM2.5 laser dust sensor, streamed CSV logs to PostgreSQL, calibrated against CPCB station data (R2 = 0.84)

SKILLS: python, pytorch, react, qgis, arduino, sql, pandas, data viz`;

interface ProfileStudioClientProps {
  user: NavbarUser;
  initialProfile: PrivateStudentProfile | null;
}

export function ProfileStudioClient({
  user,
  initialProfile,
}: ProfileStudioClientProps) {
  const router = useRouter();

  // Consent & Privacy controls
  const [isPublicConsent, setIsPublicConsent] = useState(
    initialProfile?.isPublicConsent ?? false
  );
  const [showSchool, setShowSchool] = useState(
    initialProfile?.showSchool ?? true
  );
  const [showGrade, setShowGrade] = useState(
    initialProfile?.showGrade ?? true
  );
  const [showEmail, setShowEmail] = useState(
    initialProfile?.showEmail ?? false
  );
  const [showLinks, setShowLinks] = useState(
    initialProfile?.showLinks ?? true
  );

  // Upload & AI ingestion state
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [projectFiles, setProjectFiles] = useState<File[]>([]);
  const [rawResumeText, setRawResumeText] = useState(
    initialProfile?.rawResumeText ?? ""
  );
  const [rawProjectNotes, setRawProjectNotes] = useState(
    initialProfile?.rawProjectNotes ?? ""
  );
  const [extracting, setExtracting] = useState(false);
  const [extractionNote, setExtractionNote] = useState<string>("");
  const [aiSource, setAiSource] = useState<string>(
    initialProfile?.aiExtractionSource ?? "manual"
  );

  // Editable card fields
  const [fullName, setFullName] = useState(
    initialProfile?.fullName ?? user.name
  );
  const [slug, setSlug] = useState(initialProfile?.slug ?? "");
  const [school, setSchool] = useState(initialProfile?.school ?? "");
  const [grade, setGrade] = useState<number | "">(initialProfile?.grade ?? 11);
  const [location, setLocation] = useState(initialProfile?.location ?? "");
  const [headline, setHeadline] = useState(initialProfile?.headline ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [subjectsText, setSubjectsText] = useState(
    (initialProfile?.subjects ?? []).join(", ")
  );
  const [skillsText, setSkillsText] = useState(
    (initialProfile?.skills ?? []).join(", ")
  );
  const [links, setLinks] = useState<StudentLink[]>(
    initialProfile?.links ?? []
  );
  const [projects, setProjects] = useState<ProjectDTO[]>(
    initialProfile?.projects ?? []
  );

  // Status feedback
  const [saving, setSaving] = useState(false);
  const [togglingConsent, setTogglingConsent] = useState(false);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isFeatured = initialProfile?.isBuildemicsResearcher ?? false;

  async function handleConsentToggle(nextValue: boolean) {
    setIsPublicConsent(nextValue);
    setTogglingConsent(true);
    setBanner(null);
    try {
      const res = await fetch("/api/profile/consent", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isPublicConsent: nextValue,
          showSchool,
          showGrade,
          showEmail,
          showLinks,
        }),
      });
      const data = (await res.json()) as {
        profile?: PrivateStudentProfile;
        error?: string;
      };
      if (!res.ok) {
        setIsPublicConsent(!nextValue);
        setBanner({
          type: "error",
          text: data.error || "Could not update consent.",
        });
        return;
      }
      if (data.profile?.slug && !slug) {
        setSlug(data.profile.slug);
      }
      setBanner({
        type: "success",
        text: nextValue
          ? "Consent enabled: your card is now visible in the public directory & LLM feeds."
          : "Consent turned off: your profile is now private and removed from public search & LLM feeds.",
      });
      router.refresh();
    } finally {
      setTogglingConsent(false);
    }
  }

  async function handlePrivacyFieldToggle(
    field: "showSchool" | "showGrade" | "showEmail" | "showLinks",
    value: boolean
  ) {
    if (field === "showSchool") setShowSchool(value);
    if (field === "showGrade") setShowGrade(value);
    if (field === "showEmail") setShowEmail(value);
    if (field === "showLinks") setShowLinks(value);

    try {
      await fetch("/api/profile/consent", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      router.refresh();
    } catch {
      // Saved on full save as well
    }
  }

  async function handleAIExtract() {
    if (!resumeFile && !rawResumeText.trim() && !rawProjectNotes.trim() && projectFiles.length === 0) {
      setBanner({
        type: "error",
        text: "Upload a resume PDF, attach project files, or paste project notes first.",
      });
      return;
    }

    setExtracting(true);
    setBanner(null);
    setExtractionNote("");

    try {
      const formData = new FormData();
      if (resumeFile) formData.append("resumeFile", resumeFile);
      for (const pf of projectFiles) {
        formData.append("projectFiles", pf);
      }
      if (rawResumeText.trim()) formData.append("resumeText", rawResumeText);
      if (rawProjectNotes.trim()) {
        formData.append("projectNotes", rawProjectNotes);
      }
      if (school.trim()) formData.append("school", school.trim());
      if (grade !== "") formData.append("grade", String(grade));

      const res = await fetch("/api/profile/extract", {
        method: "POST",
        body: formData,
      });

      const rawBody = await res.text();
      let data: {
        extracted?: AIExtractedProfile;
        rawResumeText?: string;
        rawProjectNotes?: string;
        error?: string;
      } = {};
      try {
        data = JSON.parse(rawBody);
      } catch {
        data = {
          error: `Server returned HTTP ${res.status}. Please refresh the page and try again.`,
        };
      }

      if (!res.ok || !data.extracted) {
        setBanner({
          type: "error",
          text: data.error || "Extraction failed. Please review your input.",
        });
        return;
      }

      const ex = data.extracted;
      setFullName(ex.fullName || fullName);
      if (ex.school) setSchool(ex.school);
      if (ex.grade) setGrade(ex.grade);
      if (ex.location) setLocation(ex.location);
      setHeadline(ex.headline);
      setBio(ex.bio);
      setSubjectsText(ex.subjects.join(", "));
      setSkillsText(ex.skills.join(", "));
      setLinks(ex.links);
      setProjects(ex.projects);
      setAiSource(ex.source);
      if (data.rawResumeText) setRawResumeText(data.rawResumeText);
      if (data.rawProjectNotes) setRawProjectNotes(data.rawProjectNotes);

      setExtractionNote(
        ex.extractionNotes ||
          `Structured via ${ex.source.toUpperCase()} AI card builder. Review and edit any field below before publishing.`
      );
      setBanner({
        type: "success",
        text: "AI generated your structured profile card! Review and edit below, then click Save & Publish.",
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error during AI extraction.",
      });
    } finally {
      setExtracting(false);
    }
  }

  async function handleSaveProfile(publishConsent?: boolean) {
    setSaving(true);
    setBanner(null);
    const targetConsent =
      publishConsent !== undefined ? publishConsent : isPublicConsent;
    if (publishConsent !== undefined) {
      setIsPublicConsent(publishConsent);
    }

    try {
      const subjects = subjectsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const cleanLinks = links
        .filter((l) => l.url.trim())
        .map((l) => ({
          label: l.label.trim() || "Link",
          url: l.url.trim().startsWith("http")
            ? l.url.trim()
            : `https://${l.url.trim()}`,
          kind: l.kind || "other",
        }));

      const cleanProjects = projects
        .filter((p) => p.title.trim() && p.summary.trim())
        .map((p) => ({
          ...p,
          title: p.title.trim(),
          summary: p.summary.trim(),
          outcomes: p.outcomes?.trim() || null,
          role: p.role?.trim() || null,
          year: p.year?.trim() || null,
          url: p.url?.trim()
            ? p.url.trim().startsWith("http")
              ? p.url.trim()
              : `https://${p.url.trim()}`
            : null,
        }));

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          slug: slug.trim() || undefined,
          school: school.trim() || null,
          grade: grade === "" ? null : Number(grade),
          location: location.trim() || null,
          headline,
          bio,
          subjects,
          skills,
          links: cleanLinks,
          projects: cleanProjects,
          isPublicConsent: targetConsent,
          showSchool,
          showGrade,
          showEmail,
          showLinks,
          rawResumeText: rawResumeText || null,
          rawProjectNotes: rawProjectNotes || null,
          aiExtractionSource: aiSource,
        }),
      });

      const data = (await res.json()) as {
        profile?: PrivateStudentProfile;
        error?: string;
      };

      if (!res.ok || !data.profile) {
        setBanner({
          type: "error",
          text: data.error || "Could not save profile.",
        });
        return;
      }

      setSlug(data.profile.slug);
      setBanner({
        type: "success",
        text: data.profile.isPublicConsent
          ? `Saved & published! Your public card is live at /students/${data.profile.slug}.`
          : "Draft saved privately. Turn on the directory consent toggle whenever you're ready to publish.",
      });
      router.refresh();
    } catch {
      setBanner({
        type: "error",
        text: "Failed to save profile due to a network error.",
      });
    } finally {
      setSaving(false);
    }
  }

  const parsedSkillsPreview = skillsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Status Banner */}
      {banner && (
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3 text-sm ${
            banner.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">{banner.text}</span>
            {isPublicConsent && slug && (
              <Link
                href={`/students/${slug}`}
                className="inline-flex items-center gap-1 font-semibold underline"
              >
                View public card <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Step 1: Explicit Consent & Per-Field Privacy */}
      <section className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-xs p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-lavender text-spark">
                Step 1 · Consent & Privacy
              </span>
              {isPublicConsent ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Globe className="w-3 h-3" /> Public in Directory
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-ink/70">
                  <Lock className="w-3 h-3" /> Private Draft
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-ink dark:text-white">
              &ldquo;Show my profile in the Buildemics public directory.&rdquo;
            </h1>
            <p className="text-sm text-ink/65 dark:text-slate-400 mt-1">
              Nothing is public without your explicit opt-in. Turning this off
              immediately hides your profile from the directory, search results,
              sitemap, and AI/LLM endpoints.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              role="switch"
              aria-checked={isPublicConsent}
              disabled={togglingConsent}
              onClick={() => handleConsentToggle(!isPublicConsent)}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors cursor-pointer ${
                isPublicConsent ? "bg-spark" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                  isPublicConsent ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
            <span className="text-sm font-semibold text-ink">
              {togglingConsent
                ? "Updating..."
                : isPublicConsent
                ? "Opted in"
                : "Not public"}
            </span>
          </div>
        </div>

        {/* Per-Field Privacy Controls */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/50 mb-3 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-spark" />
            Per-field privacy controls (enforced server-side across HTML, JSON-LD & LLMs)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                key: "showSchool" as const,
                label: "Show school name",
                value: showSchool,
              },
              {
                key: "showGrade" as const,
                label: "Show grade (6–12)",
                value: showGrade,
              },
              {
                key: "showEmail" as const,
                label: "Show contact email",
                value: showEmail,
              },
              {
                key: "showLinks" as const,
                label: "Show external links",
                value: showLinks,
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-chalk/70 border border-slate-200/80 cursor-pointer hover:border-lilac transition-colors"
              >
                <span className="text-xs sm:text-sm font-medium text-ink flex items-center gap-2">
                  {item.value ? (
                    <Eye className="w-3.5 h-3.5 text-spark" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-ink/40" />
                  )}
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={item.value}
                  onChange={(e) =>
                    handlePrivacyFieldToggle(item.key, e.target.checked)
                  }
                  className="accent-spark w-4 h-4 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Step 2: Upload Resume (PDF) + Projects & AI Card Builder */}
      <section className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-xs p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-lavender text-spark">
              Step 2 · AI Upload Studio
            </span>
            <h2 className="text-xl font-bold text-ink mt-2">
              Upload your resume or projects — AI turns them into a card
            </h2>
            <p className="text-sm text-ink/65">
              Messy resumes, informal project descriptions, PDFs, or GitHub
              links are cleaned into a structured, editable profile.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setRawResumeText(SAMPLE_MESSY_RESUME);
              setRawProjectNotes(
                "https://github.com/aarav-mehta-dev/shade-map\nAlso tutoring Grade 7 Python club on weekends."
              );
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-lavender text-spark border border-lilac/50 hover:bg-lavender/80 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Load messy sample resume
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Resume Upload + Raw Text */}
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs font-semibold text-ink/75 block mb-1.5">
                Resume PDF (up to 5 MB)
              </span>
              <div className="flex items-center gap-3 p-4 rounded-2xl border-2 border-dashed border-lilac/70 bg-lavender/40 hover:bg-lavender/70 transition-colors cursor-pointer">
                <FileUp className="w-6 h-6 text-spark shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink truncate">
                    {resumeFile
                      ? resumeFile.name
                      : "Drop or choose a Resume PDF"}
                  </p>
                  <p className="text-xs text-ink/55">
                    Server-side PDF text extraction handles multi-column layouts
                  </p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain"
                  onChange={(e) =>
                    setResumeFile(e.target.files?.[0] ?? null)
                  }
                  className="sr-only"
                />
              </div>
            </label>

            <div>
              <label className="text-xs font-semibold text-ink/75 block mb-1.5">
                Or paste resume text / messy notes
              </label>
              <textarea
                rows={5}
                value={rawResumeText}
                onChange={(e) => setRawResumeText(e.target.value)}
                placeholder="Paste raw resume text, coursework, achievements, or rough notes..."
                className="w-full p-3.5 rounded-2xl bg-chalk/60 border border-slate-200 text-xs sm:text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>
          </div>

          {/* Project Links / Files / Descriptions */}
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs font-semibold text-ink/75 block mb-1.5">
                Optional project files (PDF, README, Markdown, CSV)
              </span>
              <div className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 bg-chalk/50 hover:border-spark transition-colors cursor-pointer">
                <Plus className="w-5 h-5 text-spark shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink truncate">
                    {projectFiles.length > 0
                      ? `${projectFiles.length} file(s) attached: ${projectFiles
                          .map((f) => f.name)
                          .join(", ")}`
                      : "Attach project write-ups or abstracts"}
                  </p>
                  <p className="text-xs text-ink/55">
                    Optional — AI merges these with your resume
                  </p>
                </div>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.txt,.md,.csv,.json"
                  onChange={(e) =>
                    setProjectFiles(Array.from(e.target.files ?? []))
                  }
                  className="sr-only"
                />
              </div>
            </label>

            <div>
              <label className="text-xs font-semibold text-ink/75 block mb-1.5">
                Project links & descriptions
              </label>
              <textarea
                rows={5}
                value={rawProjectNotes}
                onChange={(e) => setRawProjectNotes(e.target.value)}
                placeholder="Paste GitHub URLs, Google Drive / arXiv links, or short descriptions of what you built..."
                className="w-full p-3.5 rounded-2xl bg-chalk/60 border border-slate-200 text-xs sm:text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-ink/60">
            {extractionNote ? (
              <span className="text-spark font-medium">{extractionNote}</span>
            ) : (
              <span>
                You can review and edit every generated field before publishing.
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={extracting}
            onClick={handleAIExtract}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white buildemics-gradient shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            {extracting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Building structured card...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Generate Card with AI</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Step 3: Review, Edit & Live Card Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Structured Form */}
        <section className="lg:col-span-7 bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-xs p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-lavender text-spark">
                Step 3 · Review & Edit
              </span>
              <h2 className="text-xl font-bold text-ink mt-2">
                Structured Profile Fields
              </h2>
            </div>
            <span className="text-xs font-medium text-ink/55 bg-chalk px-3 py-1 rounded-full">
              Source: {aiSource}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Full name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Clean profile URL slug
              </label>
              <div className="flex items-center rounded-xl bg-chalk/60 border border-slate-200 px-3">
                <span className="text-xs text-ink/45 shrink-0">/students/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-from-name"
                  className="w-full py-2.5 pl-1 bg-transparent text-sm text-ink focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                School
              </label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="e.g. National Public School"
                className="w-full px-3.5 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  Grade (6–12)
                </label>
                <select
                  value={grade}
                  onChange={(e) =>
                    setGrade(e.target.value ? Number(e.target.value) : "")
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
                >
                  <option value="">Select</option>
                  {[6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  City / Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full px-3 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">
              One-line headline *
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Grade 11 researcher exploring urban heat mitigation with satellite GIS"
              className="w-full px-3.5 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">
              Research bio / summary *
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="2–3 crisp sentences on what you research, build, and care about."
              className="w-full p-3.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Subjects (comma-separated)
              </label>
              <input
                type="text"
                value={subjectsText}
                onChange={(e) => setSubjectsText(e.target.value)}
                placeholder="Climate Science, Computer Science & AI"
                className="w-full px-3.5 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Python, PyTorch, QGIS, React"
                className="w-full px-3.5 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>
          </div>

          {/* Projects Editor */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-ink">
                Research & Projects ({projects.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setProjects((prev) => [
                    ...prev,
                    {
                      title: "",
                      summary: "",
                      outcomes: "",
                      role: "Student Builder",
                      year: "2026",
                      url: "",
                      tags: [],
                      isBuildemicsProject: false,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-lavender text-spark hover:bg-lavender/80 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add project
              </button>
            </div>

            <div className="space-y-3">
              {projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-chalk/70 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={proj.title}
                      onChange={(e) => {
                        const next = [...projects];
                        next[idx] = { ...proj, title: e.target.value };
                        setProjects(next);
                      }}
                      placeholder="Project or research title"
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-ink focus:outline-none focus:border-spark"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProjects((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-2 rounded-lg text-ink/45 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Remove project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    value={proj.summary}
                    onChange={(e) => {
                      const next = [...projects];
                      next[idx] = { ...proj, summary: e.target.value };
                      setProjects(next);
                    }}
                    placeholder="Concise summary of what you researched or built..."
                    className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-ink focus:outline-none focus:border-spark"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={proj.outcomes || ""}
                      onChange={(e) => {
                        const next = [...projects];
                        next[idx] = { ...proj, outcomes: e.target.value };
                        setProjects(next);
                      }}
                      placeholder="Outcome / metric (optional)"
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-ink focus:outline-none focus:border-spark"
                    />
                    <input
                      type="text"
                      value={proj.url || ""}
                      onChange={(e) => {
                        const next = [...projects];
                        next[idx] = { ...proj, url: e.target.value };
                        setProjects(next);
                      }}
                      placeholder="https://github.com/..."
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-ink focus:outline-none focus:border-spark"
                    />
                    <input
                      type="text"
                      value={proj.tags.join(", ")}
                      onChange={(e) => {
                        const next = [...projects];
                        next[idx] = {
                          ...proj,
                          tags: e.target.value
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean),
                        };
                        setProjects(next);
                      }}
                      placeholder="Tags: Python, GIS"
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-ink focus:outline-none focus:border-spark"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Links Editor */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-bold text-ink flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-spark" />
                External Links ({links.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setLinks((prev) => [
                    ...prev,
                    { label: "GitHub", url: "", kind: "github" },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-chalk text-ink hover:bg-lavender hover:text-spark cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add link
              </button>
            </div>
            <div className="space-y-2">
              {links.map((link, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...link, label: e.target.value };
                      setLinks(next);
                    }}
                    placeholder="Label (e.g. GitHub)"
                    className="w-32 sm:w-40 px-3 py-2 rounded-xl bg-chalk/60 border border-slate-200 text-xs sm:text-sm text-ink"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...link, url: e.target.value };
                      setLinks(next);
                    }}
                    placeholder="https://github.com/username"
                    className="flex-1 px-3 py-2 rounded-xl bg-chalk/60 border border-slate-200 text-xs sm:text-sm text-ink"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setLinks((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-2 rounded-lg text-ink/45 hover:text-rose-600 cursor-pointer"
                    aria-label="Remove link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Save / Publish Bar */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveProfile()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border border-slate-300 text-ink hover:border-spark hover:text-spark transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save changes"}</span>
            </button>

            {!isPublicConsent && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveProfile(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white buildemics-gradient shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>Consent & Publish Card</span>
              </button>
            )}
          </div>
        </section>

        {/* Sticky Live Card Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink/55">
              Live Public Card Preview
            </span>
            {isPublicConsent && slug ? (
              <Link
                href={`/students/${slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-spark hover:underline"
              >
                Open live page <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <span className="text-xs text-ink/50">Private until consent</span>
            )}
          </div>

          <div className="bg-white dark:bg-[#161923] rounded-3xl border border-lilac/60 dark:border-lilac/35 shadow-sm overflow-hidden">
            {isFeatured && <div className="h-1.5 w-full buildemics-gradient" />}
            <div className="p-6">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-lavender text-spark font-bold text-base flex items-center justify-center border border-lilac/40">
                    {(fullName || "BS")
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase() || "")
                      .join("")}
                  </div>
                  <div>
                    <p className="font-bold text-base text-ink">
                      {fullName || "Your Name"}
                    </p>
                    <p className="text-xs text-ink/60 flex items-center gap-1.5">
                      {showGrade && grade && (
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5 text-spark" />
                          Grade {grade}
                        </span>
                      )}
                      {showSchool && school && <span>· {school}</span>}
                    </p>
                  </div>
                </div>

                {isFeatured && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-lavender text-spark border border-lilac/50">
                    <Sparkles className="w-3 h-3" />
                    Buildemics Researcher
                  </span>
                )}
              </div>

              <h3 className="text-base font-semibold text-ink mb-2">
                {headline || "Your AI-generated research headline appears here"}
              </h3>
              <p className="text-sm text-ink/70 leading-relaxed mb-4">
                {bio ||
                  "Upload your resume or add project notes above and click Generate Card with AI."}
              </p>

              {projects.length > 0 && (
                <div className="mb-4 p-3 rounded-xl bg-chalk border border-slate-200/70">
                  <p className="text-[11px] font-semibold uppercase text-ink/50 mb-1">
                    Projects ({projects.length})
                  </p>
                  <p className="text-xs font-semibold text-ink truncate">
                    {projects[0].title || "Untitled project"}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {parsedSkillsPreview.slice(0, 6).map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-ink/75"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
