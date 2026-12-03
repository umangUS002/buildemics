"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("buildemics_theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage failure
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle light and dark theme"
      title="Toggle light / dark theme"
      className="w-9 h-9 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1a1d2a] text-ink/75 dark:text-slate-200 hover:border-spark hover:text-spark dark:hover:text-lilac flex items-center justify-center transition-colors cursor-pointer"
    >
      <Moon className="w-4 h-4 dark:hidden" />
      <Sun className="w-4 h-4 hidden dark:block" />
    </button>
  );
}
