"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import {
  Loader2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { PublicStudentProfile } from "@/lib/types";
import type { NavbarUser } from "./Navbar";
import { FeaturedResearchersBand } from "./FeaturedResearchersBand";
import { StudentCard } from "./StudentCard";
import { StudentPreviewModal } from "./StudentPreviewModal";

interface DirectoryClientProps {
  user: NavbarUser | null;
  initialProfiles: PublicStudentProfile[];
  facets: {
    subjects: string[];
    skills: string[];
    grades: number[];
    totalPublic: number;
    researchersCount: number;
  };
}

const SEMANTIC_PROMPTS = [
  "students who did climate research",
  "bioinformatics and antibiotics",
  "RISC-V hardware",
  "multilingual LLM safety",
];

export function DirectoryClient({
  user,
  initialProfiles,
  facets,
}: DirectoryClientProps) {
  const [profiles, setProfiles] =
    useState<PublicStudentProfile[]>(initialProfiles);
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState<number | null>(null);
  const [subject, setSubject] = useState<string>("");
  const [skill, setSkill] = useState<string>("");
  const [researchersOnly, setResearchersOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [inspecting, setInspecting] = useState<PublicStudentProfile | null>(
    null
  );

  const hasActiveFilters =
    Boolean(query.trim()) ||
    grade !== null ||
    Boolean(subject) ||
    Boolean(skill) ||
    researchersOnly;

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (!hasActiveFilters) {
        setProfiles(initialProfiles);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (grade !== null) params.set("grade", String(grade));
        if (subject) params.set("subject", subject);
        if (skill) params.set("skill", skill);
        if (researchersOnly) params.set("researchersOnly", "true");

        const res = await fetch(`/api/public/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            results: PublicStudentProfile[];
          };
          setProfiles(data.results);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Directory search failed:", err);
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    query,
    grade,
    subject,
    skill,
    researchersOnly,
    hasActiveFilters,
    initialProfiles,
  ]);

  function resetAllFilters() {
    setQuery("");
    setGrade(null);
    setSubject("");
    setSkill("");
    setResearchersOnly(false);
  }

  const heroFeatured = initialProfiles.filter((p) => p.isBuildemicsResearcher);
  const featuredProfiles = profiles.filter((p) => p.isBuildemicsResearcher);
  const otherProfiles = profiles.filter((p) => !p.isBuildemicsResearcher);

  return (
    <MotionConfig reducedMotion="user">
      {/* Compact Orbital Gradient Hero Banner matching requested design */}
      <section className="pt-8 sm:pt-10 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-3xl px-7 py-11 sm:px-14 sm:py-14 shadow-[0_24px_60px_rgba(47,26,163,0.18)]"
            style={{
              background:
                "linear-gradient(120deg, #BA8CEE 0%, #6D32E3 48%, #2F1AA3 100%)",
            }}
          >
            {/* Sweeping orbital curves + glowing nodes */}
            <svg
              className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
              viewBox="0 0 1100 420"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 120 40 C 380 40, 520 340, 1080 280"
                stroke="#FFFFFF"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />
              <path
                d="M 240 410 C 560 360, 740 240, 1120 260"
                stroke="#FFFFFF"
                strokeWidth="1"
                strokeOpacity="0.4"
              />
              <circle cx="310" cy="48" r="3" fill="#FFFFFF" fillOpacity="0.8" />
              <circle cx="678" cy="295" r="5" fill="#FFFFFF" fillOpacity="0.85" />
              <circle cx="842" cy="258" r="2.8" fill="#FFFFFF" fillOpacity="0.7" />
            </svg>

            <div className="relative z-10 max-w-2xl">
              <h1 className="font-sans text-[40px] sm:text-[56px] font-bold tracking-[-0.03em] leading-[1.06] mb-5">
                <span className="text-white">Where curiosity</span>
                <br />
                <span className="text-white">meets </span>
                <span className="text-[#1F0F6B]">rigor.</span>
              </h1>

              <p className="text-[15.5px] sm:text-[17px] text-white/90 leading-[1.6] max-w-lg mb-8">
                Upload a PDF or project notes, let AI structure your work,
                choose exactly which fields are public, and share one clean URL
                ready for mentors and AI search.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href={user ? "/profile" : "/login?mode=register"}
                    className="inline-flex items-center justify-center px-7 py-3 rounded-full text-[14px] font-semibold bg-white text-spark shadow-sm hover:bg-lavender transition-colors"
                  >
                    {user ? "Open Profile Studio" : "Build your card"}
                  </Link>
                </motion.div>

                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/for-ai"
                    className="inline-flex items-center justify-center px-7 py-3 rounded-full text-[14px] font-semibold text-white border border-white/65 hover:bg-white/12 transition-colors"
                  >
                    Explore AI index
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Directory Section (Search + Cards FIRST, Featured Dark Carousel BELOW) */}
      <div
        id="directory-browse"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      >
        {/* Clean Floating Search Bar */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          aria-label="Search and filter students"
          className="bg-white dark:bg-[#161923] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_4px_24px_rgba(37,40,41,0.04)] p-4 sm:p-5 mb-12"
        >
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            <div className="relative flex-1">
              <Search className="w-[18px] h-[18px] text-spark/70 dark:text-lilac absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search by topic, skill, or natural language (e.g. "students who did climate research")'
                aria-label="Search students by topic, skill, project, or natural language"
                className="w-full pl-11 pr-10 py-3 rounded-xl bg-chalk/60 dark:bg-[#0e1017] border border-slate-200/80 dark:border-white/10 text-[14.5px] text-ink dark:text-slate-100 placeholder:text-ink/45 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-[#12141e] focus:border-spark dark:focus:border-lilac focus:ring-2 focus:ring-spark/12 transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-ink/45 dark:text-slate-400 hover:text-ink dark:hover:text-white cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={grade ?? ""}
                onChange={(e) =>
                  setGrade(e.target.value ? Number(e.target.value) : null)
                }
                aria-label="Filter by grade"
                className="px-4 py-3 rounded-xl bg-chalk/60 dark:bg-[#0e1017] border border-slate-200/80 dark:border-white/10 text-[13.5px] font-medium text-ink dark:text-slate-200 focus:outline-none focus:border-spark dark:focus:border-lilac"
              >
                <option value="">All grades</option>
                {[6, 7, 8, 9, 10, 11, 12].map((g) => (
                  <option key={g} value={g}>
                    Grade {g}
                  </option>
                ))}
              </select>

              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-label="Filter by subject"
                className="px-4 py-3 rounded-xl bg-chalk/60 dark:bg-[#0e1017] border border-slate-200/80 dark:border-white/10 text-[13.5px] font-medium text-ink dark:text-slate-200 focus:outline-none focus:border-spark dark:focus:border-lilac"
              >
                <option value="">All subjects</option>
                {facets.subjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>

              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setResearchersOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-[13.5px] font-semibold border transition-all cursor-pointer ${
                  researchersOnly
                    ? "buildemics-gradient text-white border-transparent shadow-xs"
                    : "bg-lavender dark:bg-[#231942] text-spark dark:text-lilac border-lilac/40 dark:border-lilac/30 hover:border-spark/50"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Researchers only</span>
              </motion.button>
            </div>
          </div>

          <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-medium text-ink/45 dark:text-slate-400">
                Try:
              </span>
              {SEMANTIC_PROMPTS.map((prompt) => (
                <motion.button
                  key={prompt}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setQuery(prompt)}
                  className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                    query === prompt
                      ? "bg-spark text-white"
                      : "bg-chalk dark:bg-white/5 text-ink/65 dark:text-slate-300 hover:bg-lavender dark:hover:bg-spark/25 hover:text-spark dark:hover:text-lilac"
                  }`}
                >
                  {prompt}
                </motion.button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
              {grade !== null && (
                <button
                  type="button"
                  onClick={() => setGrade(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-lavender dark:bg-spark/30 text-spark dark:text-lilac font-semibold cursor-pointer"
                >
                  Grade {grade} <X className="w-3 h-3" />
                </button>
              )}
              {skill && (
                <button
                  type="button"
                  onClick={() => setSkill("")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-spark text-white font-semibold cursor-pointer"
                >
                  {skill} <X className="w-3 h-3" />
                </button>
              )}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="font-semibold text-spark dark:text-lilac hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
              <span className="text-ink/55 dark:text-slate-400 font-medium pl-1">
                {loading ? (
                  <span className="inline-flex items-center gap-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-spark dark:text-lilac" />
                    Searching...
                  </span>
                ) : (
                  `${profiles.length} ${
                    profiles.length === 1 ? "profile" : "profiles"
                  }`
                )}
              </span>
            </div>
          </div>
        </motion.section>

        {/* Results */}
        {profiles.length === 0 ? (
          <div className="bg-white dark:bg-[#161923] rounded-2xl border border-slate-200/80 dark:border-white/10 p-14 text-center">
            <p className="text-xl font-bold text-ink dark:text-white mb-2">
              No matching student profiles
            </p>
            <p className="text-sm text-ink/60 dark:text-slate-400 mb-6 max-w-md mx-auto">
              Try clearing a grade or skill filter, or search broadly like
              &ldquo;climate&rdquo;, &ldquo;AI&rdquo;, or &ldquo;hardware&rdquo;.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-6 py-2.5 rounded-full text-sm font-semibold text-white buildemics-gradient cursor-pointer"
            >
              Show all students
            </button>
          </div>
        ) : query.trim() ? (
          <section aria-label="Search results">
            <div className="mb-8">
              <p className="text-[13px] font-semibold text-spark dark:text-lilac mb-1.5">
                Semantic Search Results
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink dark:text-white">
                Matches for &ldquo;{query.trim()}&rdquo;
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {profiles.map((student, idx) => (
                <StudentCard
                  key={student.id}
                  index={idx}
                  student={student}
                  activeSkill={skill}
                  onSelectSkill={(s) =>
                    setSkill((prev) => (prev === s ? "" : s))
                  }
                  onQuickInspect={setInspecting}
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-16">
            {featuredProfiles.length > 0 && (
              <section aria-label="Featured Buildemics Researchers">
                <div className="mb-8">
                  <p className="text-[13px] font-semibold text-spark dark:text-lilac mb-2">
                    Featured Alumni
                  </p>
                  <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.12] text-ink dark:text-white max-w-2xl">
                    Buildemics Researchers{" "}
                    <span className="text-spark dark:text-lilac">
                      mentored one-to-one by PhDs.
                    </span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredProfiles.map((student, idx) => (
                    <StudentCard
                      key={student.id}
                      index={idx}
                      student={student}
                      activeSkill={skill}
                      onSelectSkill={(s) =>
                        setSkill((prev) => (prev === s ? "" : s))
                      }
                      onQuickInspect={setInspecting}
                    />
                  ))}
                </div>
              </section>
            )}

            {otherProfiles.length > 0 && (
              <section aria-label="Student Builders and Explorers">
                <div className="mb-8">
                  <p className="text-[13px] font-semibold text-spark dark:text-lilac mb-2">
                    Community Directory
                  </p>
                  <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.12] text-ink dark:text-white max-w-2xl">
                    Student builders{" "}
                    <span className="text-spark dark:text-lilac">
                      shipping real projects.
                    </span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {otherProfiles.map((student, idx) => (
                    <StudentCard
                      key={student.id}
                      index={idx}
                      student={student}
                      activeSkill={skill}
                      onSelectSkill={(s) =>
                        setSkill((prev) => (prev === s ? "" : s))
                      }
                      onQuickInspect={setInspecting}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Featured Dark Deep Section placed BELOW the search & directory grid */}
      <FeaturedResearchersBand
        researchers={heroFeatured}
        onQuickInspect={setInspecting}
      />

      <StudentPreviewModal
        student={inspecting}
        onClose={() => setInspecting(null)}
      />
    </MotionConfig>
  );
}
