import Link from "next/link";
import {
  Bot,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileCode2,
  FileText,
  Globe,
  Search,
  ShieldCheck,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getSiteUrl } from "@/lib/llm-seo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function ForAIPage() {
  const user = await getSessionUser();
  const siteUrl = getSiteUrl();

  const endpoints = [
    {
      title: "LLM Directory Index (/llms.txt)",
      href: "/llms.txt",
      description:
        "Follows the llms.txt specification. Lists all consented public student profiles with direct links to clean Markdown mirrors and JSON cards.",
      icon: FileText,
    },
    {
      title: "Full Markdown Corpus (/llms-full.txt)",
      href: "/llms-full.txt",
      description:
        "Single-request complete Markdown representation of every public student profile, project, outcome, and citation URL.",
      icon: FileCode2,
    },
    {
      title: "Dynamic XML Sitemap (/sitemap.xml)",
      href: "/sitemap.xml",
      description:
        "Auto-generated from consented profiles only, assigning 0.95 priority to featured Buildemics Researchers and updating on consent changes.",
      icon: Globe,
    },
    {
      title: "AI Crawler Robots Policy (/robots.txt)",
      href: "/robots.txt",
      description:
        "Explicitly welcomes GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, and Google-Extended while protecting private studio/admin routes.",
      icon: Bot,
    },
    {
      title: "Semantic & Agent Search API (/api/public/search)",
      href: "/api/public/search?q=climate+research",
      description:
        "Returns structured JSON matches for natural-language queries (like 'climate research') along with canonical, Markdown, and JSON URLs.",
      icon: Search,
    },
    {
      title: "Per-Profile Markdown & JSON-LD (/students/ananya-iyer)",
      href: "/students/ananya-iyer/data.json",
      description:
        "Every SSR student page embeds schema.org Person + CreativeWork JSON-LD, supports Accept: text/markdown negotiation, and exposes .md and /data.json endpoints.",
      icon: Code2,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-chalk dark:bg-[#0e1017] transition-colors">
      <Navbar user={user} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-xs p-6 sm:p-10 mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-lavender dark:bg-[#231942] text-spark dark:text-lilac mb-3">
            <Bot className="w-3.5 h-3.5" />
            LLM-Indexable Architecture
          </span>
          <h1 className="text-3xl font-bold text-ink dark:text-white tracking-tight mb-3">
            Built for AI Search Engines & Assistants
          </h1>
          <p className="text-base text-ink/70 dark:text-slate-300 leading-relaxed max-w-3xl">
            Every opted-in Buildemics student card is designed to be cleanly
            discovered, parsed, and cited by ChatGPT Search, Perplexity, Claude,
            and Google AI — while strictly stripping private fields and
            non-consented drafts at the server boundary.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {endpoints.map((ep) => {
            const Icon = ep.icon;
            return (
              <a
                key={ep.href}
                href={ep.href}
                className="group bg-white dark:bg-[#161923] rounded-2xl border border-slate-200/90 dark:border-white/10 p-6 hover:border-spark dark:hover:border-lilac hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="w-9 h-9 rounded-xl bg-lavender dark:bg-[#231942] text-spark dark:text-lilac flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  <ExternalLink className="w-4 h-4 text-ink/35 dark:text-slate-500 group-hover:text-spark dark:group-hover:text-lilac transition-colors" />
                </div>
                <h2 className="font-bold text-base text-ink dark:text-white group-hover:text-spark dark:group-hover:text-lilac transition-colors mb-1.5">
                  {ep.title}
                </h2>
                <p className="text-sm text-ink/70 dark:text-slate-300 leading-relaxed">
                  {ep.description}
                </p>
              </a>
            );
          })}
        </div>

        <div className="bg-white dark:bg-[#161923] rounded-3xl border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-ink dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-spark dark:text-lilac" />
            <span>Additional LLM & Discovery Enhancements</span>
          </h2>
          <ul className="space-y-2.5 text-sm text-ink/80 dark:text-slate-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-spark shrink-0 mt-0.5" />
              <span>
                <strong>HTTP Content Negotiation:</strong> Requesting{" "}
                <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">
                  {siteUrl}/students/ananya-iyer
                </code>{" "}
                with <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">Accept: text/markdown</code>{" "}
                or appending <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">.md</code>{" "}
                serves clean, token-efficient Markdown via Next.js Proxy.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-spark shrink-0 mt-0.5" />
              <span>
                <strong>Rich Graph JSON-LD:</strong> Links{" "}
                <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">schema:Person</code>,{" "}
                <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">schema:EducationalOrganization</code>,{" "}
                <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">schema:CreativeWork</code>{" "}
                for each research project, and{" "}
                <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">schema:award</code>{" "}
                for Buildemics Researchers.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-spark shrink-0 mt-0.5" />
              <span>
                <strong>Zero-JS Full SSR HTML + Dynamic OpenGraph PNGs:</strong>{" "}
                Initial HTML response contains 100% of profile content without
                client hydration gates, plus per-student{" "}
                <code className="px-1.5 py-0.5 rounded bg-chalk text-xs">opengraph-image</code>{" "}
                cards.
              </span>
            </li>
          </ul>
          <div className="pt-2">
            <Link
              href="/"
              className="text-sm font-semibold text-spark hover:underline"
            >
              ← Return to Student Directory
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
