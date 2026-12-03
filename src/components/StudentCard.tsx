"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye, Sparkles } from "lucide-react";
import type { PublicStudentProfile } from "@/lib/types";

interface StudentCardProps {
  student: PublicStudentProfile;
  index?: number;
  onSelectSkill?: (skill: string) => void;
  onQuickInspect?: (student: PublicStudentProfile) => void;
  activeSkill?: string;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function StudentCard({
  student,
  index = 0,
  onSelectSkill,
  onQuickInspect,
  activeSkill,
}: StudentCardProps) {
  const isFeatured = student.isBuildemicsResearcher;
  const metaParts = [
    student.grade ? `Grade ${student.grade}` : null,
    student.school,
  ].filter(Boolean);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.42,
        delay: Math.min((index % 6) * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4 }}
      className={`group flex flex-col bg-white dark:bg-[#161923] rounded-2xl p-7 border transition-shadow duration-200 ${
        isFeatured
          ? "border-lilac/55 dark:border-lilac/35 shadow-[0_4px_22px_rgba(92,31,208,0.05)] hover:shadow-[0_18px_40px_rgba(92,31,208,0.15)] hover:border-spark/50 dark:hover:border-lilac/70"
          : "border-slate-200/75 dark:border-white/10 shadow-[0_2px_14px_rgba(37,40,41,0.03)] hover:shadow-[0_16px_34px_rgba(37,40,41,0.08)] hover:border-lilac/70 dark:hover:border-lilac/50"
      }`}
    >
      {/* Top Row: Clean Lavender Icon Tile + Subtle Status */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
            isFeatured
              ? "buildemics-gradient text-white shadow-xs"
              : "bg-lavender dark:bg-[#231942] text-spark dark:text-lilac"
          }`}
          aria-hidden="true"
        >
          {getInitials(student.fullName)}
        </div>

        {isFeatured ? (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-semibold bg-lavender dark:bg-[#231942] text-spark dark:text-lilac">
            <Sparkles className="w-3 h-3" />
            Buildemics Researcher
          </span>
        ) : (
          student.subjects[0] && (
            <span className="text-[12px] font-medium text-ink/50 dark:text-slate-400 truncate max-w-[160px]">
              {student.subjects[0]}
            </span>
          )
        )}
      </div>

      {/* Identity */}
      <div>
        <Link
          href={`/students/${student.slug}`}
          className="text-[19px] font-bold tracking-[-0.015em] text-ink dark:text-white group-hover:text-spark dark:group-hover:text-lilac transition-colors block truncate"
        >
          {student.fullName}
        </Link>
        {metaParts.length > 0 && (
          <p className="text-[13px] text-ink/55 dark:text-slate-400 mt-0.5 truncate">
            {metaParts.join(" · ")}
          </p>
        )}
      </div>

      {/* Headline & Concise Bio */}
      <h3 className="text-[15px] font-semibold text-ink dark:text-slate-100 leading-[1.45] mt-4 line-clamp-2">
        {student.headline}
      </h3>
      <p className="text-[14px] text-ink/65 dark:text-slate-400 leading-[1.6] line-clamp-2 mt-2 mb-5">
        {student.bio}
      </p>

      {/* Clean Minimal Footer */}
      <div className="mt-auto">
        <div className="flex flex-wrap gap-1.5 mb-5">
          {student.skills.slice(0, 3).map((skill) => {
            const isActive =
              activeSkill?.toLowerCase() === skill.toLowerCase();
            return (
              <motion.button
                key={skill}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => onSelectSkill?.(skill)}
                className={`px-2.5 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-spark text-white"
                    : "bg-chalk dark:bg-white/5 text-ink/70 dark:text-slate-300 hover:bg-lavender dark:hover:bg-spark/30 hover:text-spark dark:hover:text-lilac"
                }`}
              >
                {skill}
              </motion.button>
            );
          })}
          {student.skills.length > 3 && (
            <span className="px-1.5 py-1 text-[12px] text-ink/45 dark:text-slate-500">
              +{student.skills.length - 3}
            </span>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2 text-[13px]">
          <button
            type="button"
            onClick={() => onQuickInspect?.(student)}
            className="inline-flex items-center gap-1.5 font-medium text-ink/55 dark:text-slate-400 hover:text-spark dark:hover:text-lilac transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick inspect</span>
          </button>

          <Link
            href={`/students/${student.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-spark dark:text-lilac hover:text-deep dark:hover:text-white transition-colors"
          >
            <span>View profile</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
