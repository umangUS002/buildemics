"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Loader2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { PublicStudentProfile } from "@/lib/types";
import type { NavbarUser } from "./Navbar";
import { HeroSpotlight } from "./HeroSpotlight";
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

  function handleHeroGradeSelect(selected: number) {
    setGrade((prev) => (prev === selected ? null : selected));
    const el = document.getElementById("directory-browse");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const heroFeatured = initialProfiles.filter((p) => p.isBuildemicsResearcher);
  const featuredProfiles = profiles.filter((p) => p.isBuildemicsResearcher);
  const otherProfiles = profiles.filter((p) => !p.isBuildemicsResearcher);

  return (
    <MotionConfig reducedMotion="user">
      {/* Hero Section matching buildemics.com exact visual style */}
      <section className="buildemics-hero-glow overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className="inline-flex items-center px-4 py-1.5 rounded-full bg-white shadow-[0_4px_20px_rgba(92,31,208,0.10)] border border-lilac/30 text-[12.5px] font-semibold text-spark mb-7"
              >
                Grades 6 to 12, one to one with PhD mentors
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="text-[42px] sm:text-[56px] lg:text-[64px] font-bold text-ink tracking-[-0.035em] leading-[1.04] mb-6"
              >
                Where curiosity
                <br />
                meets <span className="text-spark">public proof.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="text-[16px] sm:text-[17.5px] text-ink/70 leading-[1.65] max-w-xl mb-8"
              >
                Buildemics pairs school students with working PhD researchers for
                ten weeks of real research. Explore student projects, skills,
                and verified research cards across Grades 6–12.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24 }}
                className="flex flex-wrap items-center gap-3.5 mb-9"
              >
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href={user ? "/profile" : "/login?mode=register"}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[14.5px] font-semibold text-white buildemics-gradient shadow-[0_8px_24px_rgba(92,31,208,0.28)] hover:opacity-95 transition-opacity"
                  >
                    <span>
                      {user ? "Open Profile Studio" : "Build your card"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/for-ai"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[14.5px] font-semibold text-spark bg-white border border-spark/70 hover:bg-lavender transition-colors"
                  >
                    <Bot className="w-4 h-4" />
                    <span>AI &amp; LLM Index</span>
                  </Link>
                </motion.div>
              </motion.div>

              {/* Signature Grade Pill Circles matching buildemics.com */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3 }}
              >
                <p className="text-[13px] font-medium text-ink/60 mb-3">
                  Browse directory by grade:
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {[6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <motion.button
                      key={g}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() => handleHeroGradeSelect(g)}
                      className={`w-10 h-10 rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer ${
                        grade === g
                          ? "buildemics-gradient text-white shadow-md"
                          : "bg-white text-ink shadow-[0_3px_12px_rgba(37,40,41,0.07)] border border-slate-100 hover:border-spark/40 hover:text-spark"
                      }`}
                    >
                      {g}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </motion.div>

            <div className="lg:col-span-5">
              <HeroSpotlight featured={heroFeatured} />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Dark Deep Section matching buildemics.com Founding Cohort band */}
      <FeaturedResearchersBand
        researchers={heroFeatured}
        onQuickInspect={setInspecting}
      />

      {/* Main Directory Section on Chalk #F1F5F6 */}
      <div
        id="directory-browse"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
      >
        {/* Clean Floating Search Bar */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          aria-label="Search and filter students"
          className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_rgba(37,40,41,0.04)] p-4 sm:p-5 mb-12"
        >
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            <div className="relative flex-1">
              <Search className="w-[18px] h-[18px] text-spark/70 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search by topic, skill, or natural language (e.g. "students who did climate research")'
                aria-label="Search students by topic, skill, project, or natural language"
                className="w-full pl-11 pr-10 py-3 rounded-xl bg-chalk/60 border border-slate-200/80 text-[14.5px] text-ink placeholder:text-ink/45 focus:outline-none focus:bg-white focus:border-spark focus:ring-2 focus:ring-spark/12 transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-ink/45 hover:text-ink cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-label="Filter by subject"
                className="px-4 py-3 rounded-xl bg-chalk/60 border border-slate-200/80 text-[13.5px] font-medium text-ink focus:outline-none focus:border-spark"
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
                    : "bg-lavender text-spark border-lilac/40 hover:border-spark/50"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Researchers only</span>
              </motion.button>
            </div>
          </div>

          <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-medium text-ink/45">Try:</span>
              {SEMANTIC_PROMPTS.map((prompt) => (
                <motion.button
                  key={prompt}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setQuery(prompt)}
                  className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                    query === prompt
                      ? "bg-spark text-white"
                      : "bg-chalk text-ink/65 hover:bg-lavender hover:text-spark"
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-lavender text-spark font-semibold cursor-pointer"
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
                  className="font-semibold text-spark hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
              <span className="text-ink/55 font-medium pl-1">
                {loading ? (
                  <span className="inline-flex items-center gap-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-spark" />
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
          <div className="bg-white rounded-2xl border border-slate-200/80 p-14 text-center">
            <p className="text-xl font-bold text-ink mb-2">
              No matching student profiles
            </p>
            <p className="text-sm text-ink/60 mb-6 max-w-md mx-auto">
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
              <p className="text-[13px] font-semibold text-spark mb-1.5">
                Semantic Search Results
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink">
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
                  <p className="text-[13px] font-semibold text-spark mb-2">
                    Featured Alumni
                  </p>
                  <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.12] text-ink max-w-2xl">
                    Buildemics Researchers{" "}
                    <span className="text-spark">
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
                  <p className="text-[13px] font-semibold text-spark mb-2">
                    Community Directory
                  </p>
                  <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.12] text-ink max-w-2xl">
                    Student builders{" "}
                    <span className="text-spark">shipping real projects.</span>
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

      <StudentPreviewModal
        student={inspecting}
        onClose={() => setInspecting(null)}
      />
    </MotionConfig>
  );
}
