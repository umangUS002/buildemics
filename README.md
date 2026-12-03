# Buildemics Student Public Directory

A consent-first, LLM-indexable public directory where school students (Grades 6–12) log in, opt in to share their profile, upload a resume (PDF) or project notes/files, and let AI turn them into a structured, editable profile card.

Built with **React 19, Next.js 16 (App Router), TypeScript, Tailwind CSS, Prisma, and PostgreSQL**.

## Key Features

- **Auth, Consent & Granular Privacy**: Email/password sign-up & login, Google OAuth 2.0 (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`), plus one-click evaluator demo accounts. Explicit opt-in (*"Show my profile in the Buildemics public directory"*) and per-field toggles (`showSchool`, `showGrade`, `showEmail`, `showLinks`) are enforced strictly at the server serialization boundary across SSR HTML, JSON-LD, Markdown, API, and Open Graph images.
- **AI Resume & Project Card Studio**: Server-side PDF text extraction (`unpdf`) + structured LLM extraction (`GROQ_API_KEY`, `GEMINI_API_KEY`, or `OPENAI_API_KEY`, with a deterministic heuristic parser fallback for messy resumes when offline), live side-by-side card preview, and full manual editing before publishing.
- **Featured Buildemics Researchers**: Alumni who completed a 1-on-1 PhD-mentored programme receive the **Buildemics Researcher** badge and always sort first. Includes an `/admin` panel to toggle researcher badges and mentor metadata.
- **Hybrid Semantic & Structured Search**: Natural-language search (e.g., `"students who did climate research"`), concept expansion + optional vector embeddings, plus Grade (6–12), Subject, Skill, and Researcher filters.
- **LLM-Indexable Architecture**:
  - Server-rendered HTML on `/` and `/students/[slug]` with clean canonical URLs
  - `schema.org` `Person` + `CreativeWork` + `EducationalOrganization` JSON-LD on every profile, and `CollectionPage` + `ItemList` on `/`
  - Dynamic `/sitemap.xml` and AI-friendly `/robots.txt` (`GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`)
  - `/llms.txt` directory index & `/llms-full.txt` complete Markdown corpus
  - Per-profile `/students/[slug].md` (plus `Accept: text/markdown` content negotiation via `src/proxy.ts`) and `/students/[slug]/data.json`
  - Dynamic per-profile Open Graph preview images (`/students/[slug]/opengraph-image`) and Share / Copy AI Citation actions
  - `/for-ai` inspection page

## Demo Accounts (Pre-Seeded)

- **Demo Student**: `student@buildemics.org` / `Buildemics2026!`
- **Demo Admin**: `admin@buildemics.org` / `AdminBuildemics2026!`

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure `DATABASE_URL`, `AUTH_SECRET`, and `GROQ_API_KEY` (or `GEMINI_API_KEY` / `OPENAI_API_KEY`):
   ```bash
   cp .env.example .env
   ```
3. Push the Prisma schema and seed 10 realistic student profiles:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Deploying to Vercel

1. Connect your GitHub repo to Vercel and attach a PostgreSQL database (Neon, Supabase, or Vercel Postgres).
2. Set `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and `GROQ_API_KEY` (or `GEMINI_API_KEY` / `OPENAI_API_KEY`) in Vercel Environment Variables.
3. Build command: `npm run build` (runs `prisma generate && next build`).
4. Run `npx prisma db push` once against your production database (the app also auto-seeds the 10 sample student profiles on first boot if the database is empty).
