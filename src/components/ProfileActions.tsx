"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FileText,
  Quote,
  Share2,
} from "lucide-react";

interface ProfileActionsProps {
  slug: string;
  fullName: string;
  headline: string;
  canonicalUrl: string;
  jsonLd: Record<string, unknown>;
}

export function ProfileActions({
  slug,
  fullName,
  headline,
  canonicalUrl,
  jsonLd,
}: ProfileActionsProps) {
  const [copiedType, setCopiedType] = useState<"url" | "citation" | null>(null);
  const [showSchema, setShowSchema] = useState(false);

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${fullName} — Buildemics Student Directory`,
          text: headline,
          url: canonicalUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    navigator.clipboard.writeText(canonicalUrl);
    setCopiedType("url");
    setTimeout(() => setCopiedType(null), 2000);
  }

  function handleCopyCitation() {
    const today = new Date().toISOString().slice(0, 10);
    const citation = `${fullName}. "${headline}." Buildemics Student Public Directory. Accessed ${today}. ${canonicalUrl}`;
    navigator.clipboard.writeText(citation);
    setCopiedType("citation");
    setTimeout(() => setCopiedType(null), 2200);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white buildemics-gradient shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
        >
          {copiedType === "url" ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Link copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>Share profile</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleCopyCitation}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white border border-slate-200 text-ink hover:border-spark hover:text-spark transition-colors cursor-pointer"
        >
          {copiedType === "citation" ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Citation copied</span>
            </>
          ) : (
            <>
              <Quote className="w-3.5 h-3.5 text-spark" />
              <span>Copy AI citation</span>
            </>
          )}
        </button>

        <a
          href={`/students/${slug}.md`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white border border-slate-200 text-ink hover:border-spark hover:text-spark transition-colors"
        >
          <FileText className="w-3.5 h-3.5 text-spark" />
          <span>Markdown (.md)</span>
        </a>

        <a
          href={`/students/${slug}/data.json`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white border border-slate-200 text-ink hover:border-spark hover:text-spark transition-colors"
        >
          <Code2 className="w-3.5 h-3.5 text-spark" />
          <span>JSON Card</span>
        </a>

        <button
          type="button"
          onClick={() => setShowSchema((prev) => !prev)}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-medium text-ink/70 hover:text-spark hover:bg-lavender/60 transition-colors cursor-pointer"
        >
          <span>JSON-LD</span>
          {showSchema ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {showSchema && (
        <div className="p-4 rounded-2xl bg-ink text-slate-100 text-xs overflow-x-auto border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-lilac">
              Embedded schema.org/Person JSON-LD (LLM-indexable)
            </span>
            <button
              type="button"
              onClick={() =>
                navigator.clipboard.writeText(JSON.stringify(jsonLd, null, 2))
              }
              className="inline-flex items-center gap-1 text-[11px] text-white/80 hover:text-white cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              Copy JSON-LD
            </button>
          </div>
          <pre className="font-mono text-[11px] leading-relaxed">
            {JSON.stringify(jsonLd, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
