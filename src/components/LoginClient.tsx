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

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in environment variables. You can sign in with email or Demo access below.",
  google_cancelled: "Google sign-in was cancelled.",
  google_state_mismatch: "Security check expired. Please try Google sign-in again.",
  google_unverified_email:
    "Your Google account email must be verified to sign in.",
  google_token_failed: "Could not complete Google authentication. Please try again.",
  google_userinfo_failed: "Unable to read your Google profile info.",
  google_auth_failed: "Google sign-in failed. Please try again.",
};

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function LoginClient({
  initialMode,
  initialError,
}: {
  initialMode: "login" | "register";
  initialError?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    initialError ? OAUTH_ERROR_MESSAGES[initialError] || "Sign-in failed." : ""
  );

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
      <div className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lavender dark:bg-[#231942] text-spark dark:text-lilac text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Buildemics Student Portal
          </span>
          <h1 className="text-2xl font-bold text-ink dark:text-white tracking-tight">
            {mode === "login"
              ? "Welcome back"
              : "Create your student account"}
          </h1>
          <p className="text-sm text-ink/65 dark:text-slate-400 mt-1">
            {mode === "login"
              ? "Sign in with Google or email to manage consent and edit your card."
              : "Sign up with Google or email to turn your resume into a profile card."}
          </p>
        </div>

        {/* Google OAuth Button */}
        <a
          href="/api/auth/google"
          className="w-full py-3 px-4 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1c202e] hover:bg-chalk/70 dark:hover:bg-[#24293a] hover:border-slate-300 transition-colors flex items-center justify-center gap-2.5 text-sm font-semibold text-ink dark:text-white shadow-2xs"
        >
          <GoogleLogo />
          <span>Continue with Google</span>
        </a>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200 dark:border-white/10" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white dark:bg-[#161923] px-3 text-ink/45 dark:text-slate-400 font-medium">
              or with email
            </span>
          </div>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-chalk mb-5">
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
