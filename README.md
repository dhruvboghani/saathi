# Sathi

A fast, low-JS public-utility website for Indian citizens in **English (`/en`)**, **Gujarati (`/gu`)**, and **Hindi (`/hi`)**.

1. **Daily rates:** Gold (24K/22K), silver, petrol, diesel, and CNG by city with 30-day SVG charts, unit converter, CSV download, and price alerts.
2. **Scheme finder:** Deterministic rule-based eligibility checker (`scheme_rules`) showing schemes you **likely qualify** for, documents needed, verification date, and official portal links.
3. **Document drafter:** RTI applications, 11-month rent agreements, consumer complaints, and affidavits with live paper preview and server-side PDF & Word (`.docx`) export.

---

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase, Anthropic, Razorpay, and Cron secrets.
3. Apply the database schema and sample seed data:
   ```bash
   psql "$DATABASE_URL" -f supabase/migrations/202612080001_initial_schema.sql -f supabase/seed.sql
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local dev server
- `npm run build` — Build production app
- `npm run start` — Serve production build
- `npm run typecheck` — Run strict TypeScript check
- `npm run lint` — Run ESLint
- `npm test` — Run unit tests (`tests/*.test.mjs`)
- `npm run check:budget` — Verify CSS & route JS budgets
- `npm run analyze` — Run `@next/bundle-analyzer`

---

## Adding Data

- **Add a city:** Insert into `public.cities(name, state, slug)`, add base rates in `src/lib/rates/provider.ts`, and trigger `POST /api/cron/rates` with `CRON_SECRET`.
- **Add a scheme:** Insert into `public.schemes` (with `source_url`, `apply_url`, `last_verified_at`) and its deterministic criteria into `public.scheme_rules`.
- **Add a document template:** Insert into `public.document_templates(type, language, is_premium, questions, body_template)`.

---

## Size Report

Run `npm run build && npm run check:budget` to generate the live gzipped breakdown for every route. Total CSS is under 6 KB gzipped, and content routes use React Server Components with zero heavy client libraries (no chart, PDF, DOCX, animation, or i18n client bundles).

---

## Monthly SEO / AEO / GEO Process

- **Sitemaps & Robots:** `/sitemap.xml` (with `hreflang` for `en`, `gu`, `hi`, and `x-default`) and `/robots.txt`.
- **`/llms.txt`:** Short Markdown map of key sections. *(Note: `/llms.txt` is an unofficial, emerging convention and a low-cost extra, not a search ranking factor.)*
- **Keyword Map:** Tracked in `docs/keyword-map.json` to prevent cannibalisation across English, Gujarati, Hindi, and Hinglish.
- **GEO Citation Tracking:** Run `node scripts/track-geo-citations.mjs` monthly to record citations across AI assistants and segment referrals from `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, and `claude.ai`.
