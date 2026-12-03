"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  Check,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export interface AdminProfileRow {
  id: string;
  slug: string;
  fullName: string;
  email: string;
  school: string | null;
  grade: number | null;
  isPublicConsent: boolean;
  isBuildemicsResearcher: boolean;
  researchProgramCohort: string | null;
  mentorName: string | null;
  mentorTopic: string | null;
  projectCount: number;
}

export function AdminClient({
  initialProfiles,
}: {
  initialProfiles: AdminProfileRow[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState<AdminProfileRow[]>(initialProfiles);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cohortInput, setCohortInput] = useState("");
  const [mentorInput, setMentorInput] = useState("");
  const [topicInput, setTopicInput] = useState("");

  async function toggleResearcher(row: AdminProfileRow) {
    setSavingId(row.id);
    const nextValue = !row.isBuildemicsResearcher;
    try {
      const res = await fetch(`/api/admin/profiles/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isBuildemicsResearcher: nextValue,
          researchProgramCohort:
            row.researchProgramCohort ||
            (nextValue ? "2026 · 10-Week PhD Mentorship" : null),
          mentorName: row.mentorName,
          mentorTopic: row.mentorTopic,
        }),
      });
      if (res.ok) {
        setRows((prev) =>
          prev.map((r) =>
            r.id === row.id
              ? {
                  ...r,
                  isBuildemicsResearcher: nextValue,
                  researchProgramCohort:
                    r.researchProgramCohort ||
                    (nextValue ? "2026 · 10-Week PhD Mentorship" : null),
                }
              : r
          )
        );
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  }

  function startEditMeta(row: AdminProfileRow) {
    setEditingId(row.id);
    setCohortInput(row.researchProgramCohort || "2026 · 10-Week PhD Mentorship");
    setMentorInput(row.mentorName || "");
    setTopicInput(row.mentorTopic || "");
  }

  async function saveMeta(row: AdminProfileRow) {
    setSavingId(row.id);
    try {
      const res = await fetch(`/api/admin/profiles/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isBuildemicsResearcher: row.isBuildemicsResearcher,
          researchProgramCohort: cohortInput.trim() || null,
          mentorName: mentorInput.trim() || null,
          mentorTopic: topicInput.trim() || null,
        }),
      });
      if (res.ok) {
        setRows((prev) =>
          prev.map((r) =>
            r.id === row.id
              ? {
                  ...r,
                  researchProgramCohort: cohortInput.trim() || null,
                  mentorName: mentorInput.trim() || null,
                  mentorTopic: topicInput.trim() || null,
                }
              : r
          )
        );
        setEditingId(null);
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-xs p-6 sm:p-8 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-lavender dark:bg-[#231942] text-spark dark:text-lilac mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Buildemics Program Admin
            </span>
            <h1 className="text-2xl font-bold text-ink dark:text-white tracking-tight">
              Featured &ldquo;Buildemics Researcher&rdquo; Controls
            </h1>
            <p className="text-sm text-ink/65 dark:text-slate-400 mt-1">
              Toggle the Buildemics Researcher badge for students who completed
              a mentorship programme. Featured students always appear first in
              the public directory.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-slate-200 text-ink hover:border-spark hover:text-spark transition-colors"
          >
            View live directory <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden">
        <div className="divide-y divide-slate-100 dark:divide-white/10">
          {rows.map((row) => (
            <div key={row.id} className="p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-bold text-base text-ink dark:text-white">
                      {row.fullName}
                    </span>
                    {row.isBuildemicsResearcher && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-lavender text-spark border border-lilac/50">
                        <Sparkles className="w-3 h-3" />
                        Buildemics Researcher
                      </span>
                    )}
                    {row.isPublicConsent ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                        <Globe className="w-3 h-3" /> Public
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-ink/60">
                        <Lock className="w-3 h-3" /> Private
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink/60">
                    {[
                      row.email,
                      row.grade ? `Grade ${row.grade}` : null,
                      row.school,
                      `${row.projectCount} projects`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {row.isBuildemicsResearcher && row.mentorName && (
                    <p className="text-xs text-spark mt-1 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {row.researchProgramCohort} · Mentor: {row.mentorName}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {row.isPublicConsent && (
                    <Link
                      href={`/students/${row.slug}`}
                      className="px-3 py-1.5 rounded-full text-xs font-medium border border-slate-200 text-ink hover:border-spark"
                    >
                      View card
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => startEditMeta(row)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-chalk text-ink hover:bg-slate-200/70 cursor-pointer"
                  >
                    Edit mentor info
                  </button>

                  <button
                    type="button"
                    disabled={savingId === row.id}
                    onClick={() => toggleResearcher(row)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      row.isBuildemicsResearcher
                        ? "buildemics-gradient text-white shadow-xs"
                        : "bg-lavender text-spark border border-lilac/50 hover:bg-lavender/80"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {savingId === row.id
                        ? "Updating..."
                        : row.isBuildemicsResearcher
                        ? "Featured Researcher (On)"
                        : "Mark as Researcher"}
                    </span>
                  </button>
                </div>
              </div>

              {editingId === row.id && (
                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] font-semibold text-ink/60 mb-1">
                      Cohort
                    </label>
                    <input
                      type="text"
                      value={cohortInput}
                      onChange={(e) => setCohortInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-chalk border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink/60 mb-1">
                      PhD Mentor Name
                    </label>
                    <input
                      type="text"
                      value={mentorInput}
                      onChange={(e) => setMentorInput(e.target.value)}
                      placeholder="Dr. Arnab Choudhury, Columbia"
                      className="w-full px-3 py-2 rounded-xl bg-chalk border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink/60 mb-1">
                      Research Topic
                    </label>
                    <input
                      type="text"
                      value={topicInput}
                      onChange={(e) => setTopicInput(e.target.value)}
                      placeholder="Computational Ecology"
                      className="w-full px-3 py-2 rounded-xl bg-chalk border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveMeta(row)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold bg-spark text-white cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-2 rounded-full text-xs font-medium text-ink/60 hover:text-ink cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
