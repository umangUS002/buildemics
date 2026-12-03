"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, ShieldCheck, User as UserIcon, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export interface NavbarUser {
  userId: string;
  email: string;
  name: string;
  role: "STUDENT" | "ADMIN";
}

function BuildemicsLogoMark() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="url(#buildemics_logo_grad)" />
      <path
        d="M8.5 11.2C8.5 10.3 9.2 9.6 10.1 9.7C12.2 10 14.3 10.7 15.6 11.7V22.3C14.1 21.4 12 20.8 9.9 20.6C9.1 20.5 8.5 19.8 8.5 19V11.2Z"
        fill="white"
        fillOpacity="0.95"
      />
      <path
        d="M23.5 11.2C23.5 10.3 22.8 9.6 21.9 9.7C19.8 10 17.7 10.7 16.4 11.7V22.3C17.9 21.4 20 20.8 22.1 20.6C22.9 20.5 23.5 19.8 23.5 19V11.2Z"
        fill="white"
        fillOpacity="0.78"
      />
      <path
        d="M16 6.2L16.8 8.2L18.8 9L16.8 9.8L16 11.8L15.2 9.8L13.2 9L15.2 8.2L16 6.2Z"
        fill="#EADFFF"
      />
      <defs>
        <linearGradient
          id="buildemics_logo_grad"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#7C44EC" />
          <stop offset="1" stopColor="#2F1AA3" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Navbar({ user }: { user: NavbarUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const navItems = [
    { href: "/", label: "Directory" },
    { href: "/for-ai", label: "For AI & LLMs" },
    ...(user ? [{ href: "/profile", label: "Profile Studio" }] : []),
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#12141e]/95 backdrop-blur-md border-b border-slate-200/70 dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          aria-label="Buildemics Student Directory Home"
        >
          <span className="transition-transform group-hover:scale-105">
            <BuildemicsLogoMark />
          </span>
          <span className="font-bold text-[19px] tracking-[-0.025em] text-ink dark:text-white">
            buildemics
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[14px] font-medium transition-colors ${
                  active
                    ? "text-spark dark:text-lilac"
                    : "text-ink/80 dark:text-slate-300 hover:text-spark dark:hover:text-lilac"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href="https://buildemics.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14px] font-medium text-ink/70 dark:text-slate-400 hover:text-spark dark:hover:text-lilac transition-colors"
          >
            buildemics.com
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />

          {user ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink/75 dark:text-slate-300 pr-1">
                {user.role === "ADMIN" ? (
                  <ShieldCheck className="w-4 h-4 text-spark dark:text-lilac" />
                ) : (
                  <UserIcon className="w-4 h-4 text-spark dark:text-lilac" />
                )}
                <span className="max-w-[140px] truncate">{user.name}</span>
              </span>
              <Link
                href="/profile"
                className="px-5 py-2.5 rounded-full text-[13.5px] font-semibold text-white buildemics-gradient shadow-xs hover:opacity-95 transition-opacity"
              >
                Profile Studio
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="p-2 rounded-full text-ink/55 dark:text-slate-400 hover:text-ink dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/for-ai"
                className="px-5 py-2 rounded-full text-[13.5px] font-medium text-spark dark:text-lilac border border-spark/70 dark:border-lilac/50 bg-white dark:bg-transparent hover:bg-lavender dark:hover:bg-white/5 transition-colors"
              >
                AI Index
              </Link>
              <Link
                href="/login"
                className="px-3 py-2 text-[14px] font-medium text-ink dark:text-slate-200 hover:text-spark dark:hover:text-lilac transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/login?mode=register"
                className="px-5 py-2.5 rounded-full text-[13.5px] font-semibold text-white buildemics-gradient shadow-xs hover:opacity-95 transition-opacity"
              >
                Build your card
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="p-2 rounded-lg text-ink dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#12141e] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                pathname === item.href
                  ? "bg-lavender dark:bg-spark/25 text-spark dark:text-lilac"
                  : "text-ink dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-white buildemics-gradient"
                >
                  Open Profile Studio
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center px-4 py-2 rounded-full text-sm font-medium border border-slate-200 dark:border-white/15 text-ink dark:text-slate-200"
                >
                  Sign out ({user.name})
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full text-sm font-medium border border-spark/60 dark:border-lilac/50 text-spark dark:text-lilac"
                >
                  Log in
                </Link>
                <Link
                  href="/login?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-white buildemics-gradient"
                >
                  Build your card
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
