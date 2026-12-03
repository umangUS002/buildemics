# Buildemics Student Public Directory

**Live App:** https://buildemics-ruby.vercel.app  
**Stack:** React 19 · Next.js 16 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Prisma · PostgreSQL

A consent-first, LLM-indexable public directory where school students (Grades 6–12) sign in, opt in to share their profile, upload a resume (PDF) or project notes, and let AI structure them into an editable profile card.

---

## Key Features

- **Auth & Consent (`/login`, `/profile`)**: Email/password sign-up & login, Google OAuth 2.0, and one-click evaluator demo accounts. Explicit opt-in (*"Show my profile in the Buildemics public directory."*) and per-field privacy toggles (`school`, `grade`, `email`, `links`) are enforced server-side.
- **AI Profile Studio (`/profile`)**: Server-side PDF text extraction (`unpdf`) + structured LLM extraction (**Groq** `openai/gpt-oss-120b`, **Gemini**, or **OpenAI**, with a deterministic fallback parser offline), full field editing, and live card preview.
- **Directory & Semantic Search (`/`, `/students/[slug]`)**: Featured **Buildemics Researchers** carousel and priority sorting, `/admin` badge/mentor controls, natural-language semantic search (`/api/public/search`), and Grade (`6–12`) / Subject / Skill filters.
- **LLM-Indexable Endpoints (`/for-ai`)**: SSR HTML with `schema.org` `Person`, `CreativeWork`, and `CollectionPage` JSON-LD, `/sitemap.xml`, AI-friendly `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/students/[slug].md` (`Accept: text/markdown`), `/students/[slug]/data.json`, and dynamic Open Graph PNGs (`/students/[slug]/opengraph-image`).
- **UI & Theme**: Buildemics brand palette, `Inter` + `Outfit` typography, `framer-motion` animations, and Light mode default with Light/Dark toggle.

---

## Test Accounts (Pre-Seeded)

- **Demo Student:** `student@buildemics.org` / `Buildemics2026!`
- **Demo Admin:** `admin@buildemics.org` / `AdminBuildemics2026!`

---

## Local Setup & Run

1. **Clone & install dependencies:**
   ```bash
   git clone https://github.com/umangUS002/buildemics.git
   cd buildemics
   npm install --legacy-peer-deps
   ```
   *(On Windows PowerShell, use `npm.cmd` and `npx.cmd` if `.ps1` execution is disabled.)*

2. **Create `.env`:**
   ```bash
   cp .env.example .env
   ```
   Fill in:
   - `DATABASE_URL` — PostgreSQL URL (or generate one in step 3)
   - `AUTH_SECRET` — random 32+ character secret
   - `NEXT_PUBLIC_SITE_URL` — `http://localhost:3000`
   - `GROQ_API_KEY` & `GROQ_MODEL="openai/gpt-oss-120b"` *(or `GEMINI_API_KEY` / `OPENAI_API_KEY`)*
   - *(Optional)* `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` (Redirect URI: `http://localhost:3000/api/auth/google/callback`)

3. **Start PostgreSQL & initialize tables:**
   - Start a local Postgres instance with Prisma (no Docker required):
     ```bash
     npx prisma dev -n buildemics
     ```
     Copy the printed `DATABASE_URL` into `.env`.
   - Push the schema and seed 10 sample student profiles:
     ```bash
     npx prisma db push --accept-data-loss
     npm run db:seed
     ```

4. **Start the server:**
   ```bash
   npm run dev
   ```
   *(Or `npm run build && npm run start` for production.)* Open [http://localhost:3000](http://localhost:3000).

---

## Vercel Deployment

1. Provision a PostgreSQL database (e.g. [Neon](https://neon.tech)) and import the GitHub repo in [Vercel](https://vercel.com/new).
2. Configure Environment Variables in Vercel:
   - **Secret:** `DATABASE_URL`, `AUTH_SECRET`, `GROQ_API_KEY`, and optionally `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   - **Config:** `NEXT_PUBLIC_SITE_URL` (`https://buildemics-ruby.vercel.app`), `GROQ_MODEL` (`openai/gpt-oss-120b`)
3. `vercel.json` automatically runs `prisma generate`, attempts `prisma db push`, and builds Next.js. If using a pooled URL and tables weren't pushed during build, run `npx prisma db push --accept-data-loss` once locally against Neon's direct connection string. (Sample data auto-seeds on first visit if empty.)
4. For Google Sign-In in production, add `https://buildemics-ruby.vercel.app` and `https://buildemics-ruby.vercel.app/api/auth/google/callback` in Google Cloud Console and publish the OAuth consent screen.
