import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/llm-seo";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Buildemics Student Directory | Research, Projects & Skills",
    template: "%s | Buildemics Student Directory",
  },
  description:
    "Discover Buildemics student researchers (Grades 6–12) mentored 1-on-1 by PhD researchers. Search by skill, subject, grade, or natural-language research topic.",
  openGraph: {
    type: "website",
    siteName: "Buildemics Student Directory",
    title: "Buildemics Student Directory",
    description:
      "Searchable, LLM-indexable public directory of student research projects, builds, and skills.",
  },
  alternates: {
    types: {
      "text/plain": `${siteUrl}/llms.txt`,
    },
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('buildemics_theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${inter.className} min-h-full flex flex-col bg-chalk text-ink dark:bg-[#0e1017] dark:text-slate-100`}
      >
        {children}
      </body>
    </html>
  );
}
