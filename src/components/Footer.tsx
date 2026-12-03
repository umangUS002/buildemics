import Link from "next/link";
import { Bot, FileCode2, FileText, Globe, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-7 h-7 rounded-lg buildemics-gradient flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </span>
              <span className="font-bold text-[17px] tracking-[-0.02em] text-ink">
                buildemics
              </span>
            </div>
            <p className="text-sm text-ink/70 leading-relaxed max-w-sm">
              Where curious school students (Grades 6–12) showcase real
              PhD-mentored research, projects, and verified technical skills.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50 mb-3">
              Directory & Privacy
            </h3>
            <ul className="space-y-2 text-sm text-ink/75">
              <li>
                <Link href="/" className="hover:text-spark transition-colors">
                  Browse Student Cards
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-spark transition-colors">
                  Manage Consent & Profile Studio
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-spark transition-colors">
                  Student / Admin Sign In
                </Link>
              </li>
              <li>
                <a
                  href="https://buildemics.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-spark transition-colors"
                >
                  Buildemics Main Site ↗
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50 mb-3">
              LLM-Indexable Endpoints
            </h3>
            <ul className="space-y-2 text-sm text-ink/75">
              <li>
                <Link
                  href="/for-ai"
                  className="inline-flex items-center gap-1.5 hover:text-spark transition-colors"
                >
                  <Bot className="w-3.5 h-3.5 text-spark" />
                  <span>AI Crawler & Agent Guide</span>
                </Link>
              </li>
              <li>
                <a
                  href="/llms.txt"
                  className="inline-flex items-center gap-1.5 hover:text-spark transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-spark" />
                  <span>/llms.txt (Directory Index)</span>
                </a>
              </li>
              <li>
                <a
                  href="/llms-full.txt"
                  className="inline-flex items-center gap-1.5 hover:text-spark transition-colors"
                >
                  <FileCode2 className="w-3.5 h-3.5 text-spark" />
                  <span>/llms-full.txt (Full Markdown Corpus)</span>
                </a>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="inline-flex items-center gap-1.5 hover:text-spark transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-spark" />
                  <span>/sitemap.xml & JSON-LD</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink/55">
          <p>
            Consent-first student directory: profiles appear only when students
            opt in. Hidden fields are stripped server-side.
          </p>
          <p>Built with Inter & Buildemics Brand Palette</p>
        </div>
      </div>
    </footer>
  );
}
