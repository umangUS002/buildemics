"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { PublicStudentProfile } from "@/lib/types";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export function FeaturedResearchersBand({
  researchers,
  onQuickInspect,
}: {
  researchers: PublicStudentProfile[];
  onQuickInspect?: (student: PublicStudentProfile) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (researchers.length === 0) return null;

  function scrollByCard(direction: "left" | "right") {
    const el = trackRef.current;
    if (!el) return;
    const step = 360;
    el.scrollBy({
      left: direction === "right" ? step : -step,
      behavior: "smooth",
    });
  }

  return (
    <section
      aria-label="Featured Buildemics Researchers"
      className="relative overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(700px circle at 15% 15%, rgba(92, 31, 208, 0.45), transparent 60%), linear-gradient(180deg, #2F1AA3 0%, #1B0F63 55%, #120944 100%)",
      }}
    >
      <motion.svg
        animate={{ rotate: -360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute right-0 top-10 w-[560px] h-[360px] opacity-25"
        viewBox="0 0 560 360"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="380" cy="240" r="220" stroke="#BA8CEE" strokeWidth="1" />
        <circle cx="380" cy="240" r="160" stroke="#BA8CEE" strokeWidth="1" />
        <circle cx="240" cy="95" r="4" fill="#BA8CEE" />
      </motion.svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10"
        >
          <div>
            <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-lilac mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Buildemics Researchers · Featured first</span>
            </p>
            <h2 className="text-3xl sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.1] text-white max-w-2xl">
              They came in curious. They left{" "}
              <span className="text-lilac">with real research.</span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={() => scrollByCard("left")}
              aria-label="Scroll researchers left"
              className="w-10 h-10 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={() => scrollByCard("right")}
              aria-label="Scroll researchers right"
              className="w-10 h-10 rounded-full bg-white text-ink hover:bg-lavender flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>

        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {researchers.map((student, idx) => {
            const subline = [
              student.grade ? `Grade ${student.grade}` : null,
              student.mentorTopic || student.subjects[0],
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <motion.article
                key={student.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.08, 0.32),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -5 }}
                className="snap-start shrink-0 w-[300px] sm:w-[335px] flex flex-col justify-between rounded-2xl bg-[#19113D]/85 backdrop-blur-xs border border-white/12 hover:border-lilac/55 p-6 transition-colors duration-200"
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-5">
                    <div
                      className="w-11 h-11 rounded-full bg-white text-deep font-bold text-sm flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      {getInitials(student.fullName)}
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/students/${student.slug}`}
                        className="font-bold text-[15px] text-white hover:text-lilac transition-colors block truncate"
                      >
                        {student.fullName}
                      </Link>
                      {subline && (
                        <p className="text-[12.5px] text-white/60 truncate">
                          {subline}
                        </p>
                      )}
                    </div>
                  </div>

                  <h3 className="text-[18px] font-bold text-white leading-[1.32] tracking-[-0.015em] mb-3 line-clamp-2">
                    &ldquo;{student.projects[0]?.title || student.headline}&rdquo;
                  </h3>

                  <p className="text-[13.5px] text-white/70 leading-[1.6] line-clamp-3">
                    {student.bio}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => onQuickInspect?.(student)}
                    className="text-white/65 hover:text-white transition-colors cursor-pointer"
                  >
                    Quick inspect
                  </button>
                  <Link
                    href={`/students/${student.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-lilac hover:text-white transition-colors"
                  >
                    <span>Read profile</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
