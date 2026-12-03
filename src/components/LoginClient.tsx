"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

export function LoginClient({ initialMode }: { initialMode: "login" | "register" }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitAuth(
    targetMode: "login" | "register",
    payload: { name?: string; email: string; password: string },
    redirectTo = "/profile"
  ) {
    setError("");
    setLoading(true);
    try {
      const endpoint =
        targetMode === "register" ? "/api/auth/register" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitAuth(mode, { name, email, password });
  }

  return (
    <div className="max-w-md w-full mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lavender text-spark text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Buildemics Student Portal
          </span>
          <h1 className="text-2xl font-bold text-ink tracking-tight">
            {mode === "login"
              ? "Welcome back"
              : "Create your student account"}
          </h1>
          <p className="text-sm text-ink/65 mt-1">
            {mode === "login"
              ? "Sign in to manage consent, upload your resume, and edit your card."
              : "Sign up to turn your resume or projects into a public profile card."}
          </p>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-chalk mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              mode === "login"
                ? "bg-white text-ink shadow-xs"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              mode === "register"
                ? "bg-white text-ink shadow-xs"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            Sign up
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1.5">
                Full name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.edu"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-chalk/60 border border-slate-200 text-sm text-ink focus:outline-none focus:bg-white focus:border-spark"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full text-sm font-semibold text-white buildemics-gradient shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Please wait...</span>
              </>
            ) : (
              <>
                <span>
                  {mode === "login" ? "Sign in to Studio" : "Create Account"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Access for Evaluators */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/50 mb-2.5 text-center">
            Instant Demo Accounts (For Evaluators)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                submitAuth(
                  "login",
                  {
                    email: "student@buildemics.org",
                    password: "Buildemics2026!",
                  },
                  "/profile"
                )
              }
              className="px-3.5 py-2.5 rounded-xl bg-lavender/80 hover:bg-lavender border border-lilac/40 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-spark">
                <User className="w-3.5 h-3.5" />
                <span>Demo Student</span>
              </div>
              <p className="text-[11px] text-ink/65 mt-0.5 truncate">
                student@buildemics.org
              </p>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                submitAuth(
                  "login",
                  {
                    email: "admin@buildemics.org",
                    password: "AdminBuildemics2026!",
                  },
                  "/admin"
                )
              }
              className="px-3.5 py-2.5 rounded-xl bg-chalk hover:bg-slate-200/70 border border-slate-200 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <ShieldCheck className="w-3.5 h-3.5 text-spark" />
                <span>Demo Admin</span>
              </div>
              <p className="text-[11px] text-ink/65 mt-0.5 truncate">
                admin@buildemics.org
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
