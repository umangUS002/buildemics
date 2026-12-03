"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { PublicStudentProfile } from "@/lib/types";

export function HeroSpotlight({
  featured,
}: {
  featured: PublicStudentProfile[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (featured.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [featured.length]);

  const current = featured[activeIndex];
  if (!current) return null;

  const initials = current.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex items-center justify-center lg:justify-end py-4"
    >
      {/* Slowly rotating Orbital Rings matching buildemics.com */}
      <motion.svg
        animate={{ rotate: 360 }}
        transition={{ duration: 75, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute inset-0 w-full h-full max-w-[480px] mx-auto lg:ml-auto lg:mr-0 opacity-90"
        viewBox="0 0 460 460"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="230"
          cy="230"
          r="205"
          stroke="#BA8CEE"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <circle
          cx="230"
          cy="230"
          r="165"
          stroke="#BA8CEE"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <circle cx="95" cy="78" r="4" fill="#8C58E8" fillOpacity="0.65" />
        <circle cx="412" cy="170" r="3" fill="#BA8CEE" fillOpacity="0.75" />
        <circle cx="62" cy="325" r="4.5" fill="#5C1FD0" fillOpacity="0.5" />
      </motion.svg>

      {/* Signature Buildemics Arch Container */}
      <div className="relative w-full max-w-[340px] sm:max-w-[360px]">
        <div className="relative h-[400px] sm:h-[420px] rounded-t-[999px] rounded-b-3xl overflow-hidden shadow-[0_24px_60px_rgba(47,26,163,0.18)] border border-white/60 bg-gradient-to-b from-[#2F1AA3] via-[#4624CC] to-[#1D0F69] p-8 flex flex-col justify-between text-white">
          <div
            className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-lilac/25 blur-3xl"
            aria-hidden="true"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center text-center pt-4 flex-1 justify-between"
            >
              <div className="flex flex-col items-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/12 text-white/95 border border-white/20 backdrop-blur-xs mb-6">
                  <Sparkles className="w-3 h-3 text-lilac" />
                  Buildemics Researcher
                </span>

                <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs flex items-center justify-center text-2xl font-bold tracking-tight mb-4 shadow-inner">
                  {initials}
                </div>

                <p className="text-xs font-medium uppercase tracking-wider text-lilac mb-2">
                  {current.mentorTopic || current.subjects[0] || "Student Research"}
                </p>
                <p className="text-sm sm:text-[15px] font-medium text-white/90 leading-relaxed line-clamp-3 max-w-[260px]">
                  {current.headline}
                </p>
              </div>

              <div className="pb-14 text-center">
                {current.mentorName && (
                  <p className="text-[11px] text-white/70">
                    Mentored by {current.mentorName}
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating White Bottom-Left Card */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="relative sm:absolute -mt-12 sm:mt-0 sm:-left-10 sm:bottom-5 z-20 bg-white rounded-2xl shadow-[0_14px_40px_rgba(37,40,41,0.13)] border border-slate-100 px-5 py-4 w-[270px] mx-auto sm:mx-0"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.25 }}
              className="flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <Link
                  href={`/students/${current.slug}`}
                  className="font-bold text-[15px] text-ink hover:text-spark transition-colors block truncate"
                >
                  {current.fullName}
                </Link>
                <p className="text-[12.5px] text-ink/60 truncate mt-0.5">
                  {current.school ||
                    (current.grade ? `Grade ${current.grade}` : current.location)}
                </p>
              </div>
              <Link
                href={`/students/${current.slug}`}
                className="p-1.5 rounded-full bg-lavender text-spark hover:bg-spark hover:text-white transition-colors shrink-0"
                aria-label={`Open ${current.fullName} profile`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </AnimatePresence>

          {featured.length > 1 && (
            <div className="flex items-center gap-1.5 mt-3">
              {featured.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show featured researcher ${item.fullName}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "w-6 bg-spark"
                      : "w-2 bg-lilac/40 hover:bg-lilac"
                  }`}
                />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
