import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/llm-seo";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body
        className={`${inter.className} min-h-full flex flex-col bg-chalk text-ink`}
      >
        {children}
      </body>
    </html>
  );
}
