"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  ExternalLink,
  FileCode2,
  GraduationCap,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import type { PublicStudentProfile } from "@/lib/types";

interface StudentPreviewModalProps {
  student: PublicStudentProfile | null;
  onClose: () => void;
}

export function StudentPreviewModal({
  student,
  onClose,
}: StudentPreviewModalProps) {
  const [copiedCitation, setCopiedCitation] = useState(false);

  useEffect(() => {
    if (!student) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [student, onClose]);

  function handleCopyLink() {
    if (!student) return;
    const url = `${window.location.origin}/students/${student.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  }

  return (
    <AnimatePresence>
      {student && (
        <motion.div
          key="preview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${student.fullName} preview`}
          onClick={onClose}
        >
          <motion.div
            key="preview-card"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white dark:bg-[#161923] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {student.isBuildemicsResearcher && (
              <div className="h-1.5 w-full buildemics-gradient" />
            )}

            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  {student.isBuildemicsResearcher && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-lavender text-spark border border-lilac/50 mb-2.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Buildemics Researcher
                      {student.researchProgramCohort
                        ? ` · ${student.researchProgramCohort}`
                        : ""}
                    </span>
                  )}
                  <h2 className="text-2xl font-bold text-ink dark:text-white tracking-tight">
                    {student.fullName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/65 dark:text-slate-400 mt-1">
                    {student.grade && (
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap className="w-4 h-4 text-spark" />
                        Grade {student.grade}
                      </span>
                    )}
                    {student.school && <span>{student.school}</span>}
                    {student.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {student.location}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-full text-ink/50 hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-base font-semibold text-ink dark:text-white mb-2">
                {student.headline}
              </p>
              <p className="text-sm text-ink/75 dark:text-slate-300 leading-relaxed mb-5">
                {student.bio}
              </p>

              {student.isBuildemicsResearcher && student.mentorName && (
                <div className="mb-5 p-3.5 rounded-2xl bg-lavender/70 border border-lilac/40 flex items-center gap-3">
                  <Award className="w-5 h-5 text-spark shrink-0" />
                  <div className="text-xs sm:text-sm">
                    <p className="font-semibold text-ink">
                      Mentored by {student.mentorName}
                    </p>
                    {student.mentorTopic && (
                      <p className="text-ink/70">Focus: {student.mentorTopic}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50 mb-2">
                  Skills & Methods
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {student.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-chalk dark:bg-white/5 text-ink dark:text-slate-200 border border-slate-200 dark:border-white/10"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50 dark:text-slate-400">
                  Research & Projects ({student.projects.length})
                </h3>
                {student.projects.map((proj, idx) => (
                  <div
                    key={proj.id || `${proj.title}-${idx}`}
                    className="p-4 rounded-2xl bg-chalk/80 dark:bg-[#0e1017] border border-slate-200/80 dark:border-white/10"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-semibold text-sm text-ink dark:text-white">
                        {proj.title}
                      </h4>
                      {proj.year && (
                        <span className="text-xs text-ink/50 dark:text-slate-400 shrink-0">
                          {proj.year}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-ink/75 dark:text-slate-300 leading-relaxed">
                      {proj.summary}
                    </p>
                    {proj.outcomes && (
                      <p className="text-xs font-medium text-spark dark:text-lilac mt-2">
                        Outcome: {proj.outcomes}
                      </p>
                    )}
                    {proj.url && (
                      <a
                        href={proj.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-spark hover:underline mt-2"
                      >
                        <span>View project resource</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border border-slate-200 hover:border-spark text-ink transition-colors cursor-pointer"
                  >
                    {copiedCitation ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied URL
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy profile link
                      </>
                    )}
                  </button>
                  <a
                    href={`/students/${student.slug}.md`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border border-slate-200 hover:border-spark text-ink transition-colors"
                  >
                    <FileCode2 className="w-3.5 h-3.5 text-spark" />
                    Markdown
                  </a>
                </div>

                <Link
                  href={`/students/${student.slug}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-white buildemics-gradient shadow-sm hover:opacity-95 transition-opacity"
                >
                  <span>Open Full Profile</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
