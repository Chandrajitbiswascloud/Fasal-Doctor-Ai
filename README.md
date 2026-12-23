# Fasal Doctor (ফসল ডাক্তার)

> **Bengali-first AI Plant Clinic & Agronomy Companion for Indian Farmers**

Fasal Doctor helps farmers in West Bengal and across India analyze crop leaf photographs, review treatment guidance grounded in published agricultural sources, check weather-based spray suitability, ask follow-up questions to **Krishi Sathi**, and browse APMC mandi prices.

![Fasal Doctor Screenshots Placeholder](./docs/screenshots-placeholder.png)

> **Advisory Disclaimer:** AI diagnoses and Krishi Sathi replies are advisory only and are **not** a substitute for a local Block Agricultural Officer (ADA), Krishi Vigyan Kendra (KVK), or Bidhan Chandra Krishi Viswavidyalaya (BCKV) expert. Confidence scores do **not** guarantee certainty. Always follow the official pesticide label, statutory pre-harvest intervals (PHI), and local regulations.

---

## Features

- **Crop Leaf Diagnosis (`/diagnose`, `/api/diagnose`)** — Upload or capture a leaf photo with client validation and server-side magic-byte/MIME/size checks. When `GEMINI_API_KEY` is missing or unreachable, returns a **clearly labeled sample/demo** report so farmers never mistake it for a real scan of their crop.
- **Krishi Sathi AI Assistant (`/assistant`, `/api/assistant`)** — Multilingual chat grounded in active diagnosis context and BCKV/ICAR/CIBRC guidance, with prompt-injection delimiting and server-side rate limiting.
- **Mandi Prices (`/mandi`, `/api/mandi`)** — Queries Data.gov.in / Agmarknet with a TTL cache and falls back to **clearly labeled benchmark data** with timestamp when unconfigured or unreachable.
- **Weather Spray Advisories (`/weather`, `/api/weather`)** — District-level forecasts and spray suitability advisories using Open-Meteo data.
- **Multilingual UI (`bn` / `hi` / `en`)** — Default Bengali interface with Hindi and English toggles, plus statutory chemical name/dosage protections (`src/lib/i18n/pesticide-safeguards.ts`).
- **PWA & Offline Fallback** — Installable manifest and privacy-safe service worker (`public/sw.js`) that excludes API routes, authenticated pages, and storage blobs from caching.
- **Auth, History & Saved Crops** — Supabase Auth (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`) with Row Level Security (RLS) across all core tables.

---

## Tech Stack

- **Framework:** Next.js App Router, React, TypeScript
- **Styling & Motion:** Tailwind CSS, Framer Motion, Inter & Instrument Serif (`@fontsource`)
- **Backend:** Supabase (PostgreSQL, Auth, Storage, RLS)
- **AI:** Google Gemini REST API (configurable via `GEMINI_MODEL`, default `gemini-3.8-flash`)
- **Validation & Testing:** Zod, Vitest, Testing Library, Playwright

---

## Architecture Overview

```mermaid
flowchart LR
  USER["Farmer Browser / PWA (bn / hi / en)"]

  subgraph Next["Next.js App Router"]
    PAGES["Pages (/, /diagnose, /assistant, /mandi, /weather)"]
    API["API Routes (/api/diagnose, /api/assistant, /api/mandi, /api/weather)"]
    SVC["src/services/ + src/lib/ (Zod, Rate Limit, BCKV/ICAR Knowledge)"]
  end

  subgraph Ext["External Services"]
    GEM["Gemini Vision API"]
    SUP["Supabase (Auth, Postgres RLS, Private Storage)"]
    MANDI["Data.gov.in / Agmarknet (TTL Cache + Fallback)"]
    WX["Open-Meteo API"]
  end

  USER --> PAGES --> API --> SVC
  SVC --> GEM
  SVC --> SUP
  SVC --> MANDI
  SVC --> WX
```

- `src/app/` — App Router pages (dark liquid-glass landing page on `/`; high-contrast clinical light pages on inner farmer workflows) and API routes (`/api/diagnose`, `/api/assistant`, `/api/mandi`, `/api/weather`, `/api/health`)
- `src/services/` — Gemini Vision, Krishi Sathi assistant, mandi providers + TTL cache, weather, knowledge grounding, image validation, and Supabase helpers
- `src/lib/` — i18n dictionaries & pesticide safeguards, BCKV/ICAR knowledge base, Zod schemas, rate limiter, structured redacting logger
- `supabase/` — Sequential SQL migrations, RLS/storage hardening migration, rollback script, and sample-only `seed.sql`
- `docs/` — Architecture, API, DB design, security plan, migrations/rollback, and setup guides

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values (all placeholders are documented inside `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public by design; safe only when RLS is enabled.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only; never expose via `NEXT_PUBLIC_`.
- `GEMINI_API_KEY` — server-only; optional for local UI testing (falls back to labeled sample data).
- `GEMINI_MODEL` — optional override (default `gemini-3.8-flash`) without code changes.
- `DATA_GOV_IN_API_KEY` — server-only; optional (falls back to labeled benchmark mandi data).

### 3. Apply Supabase Migrations & Sample Seed
See [docs/MIGRATIONS.md](docs/MIGRATIONS.md) for the exact order:
1. Run `supabase/migrations/20261120000001_phase4_database_and_auth.sql`
2. Run `supabase/migrations/20261120000003_rls_and_storage_hardening.sql`
3. Optionally run `supabase/seed.sql` (sample/benchmark data only)

### 4. Enable Secret Scanning Pre-Commit Hook
```bash
git config core.hooksPath .githooks
```

### 5. Run Development Server
```bash
npm run dev
```

---

## Running Checks & Tests

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
npm run test:e2e
```

---

## Deployment (Vercel + Supabase)

1. Provision a Supabase project and run the migrations listed in [docs/MIGRATIONS.md](docs/MIGRATIONS.md).
2. Add all variables from `.env.example` in your Vercel project settings.
3. Deploy via Vercel CLI or connected Git repository.
4. Probe `/api/health` after deployment.

See [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) for full details.

---

## PWA Notes & Supported Languages

- Supported languages: Bengali (`bn`, default), Hindi (`hi`), English (`en`).
- The service worker caches only same-origin static shell assets and `/offline`; it explicitly bypasses `/api/*`, `/auth/*`, authenticated pages (`/dashboard`, `/profile`, `/settings`, `/history`, `/my-crops`), Supabase, Gemini, Data.gov.in, and Open-Meteo requests.

---

## Data Sources & Attribution

- **Agronomy Knowledge:** Bidhan Chandra Krishi Viswavidyalaya (BCKV), Indian Council of Agricultural Research (ICAR), Central Insecticides Board & Registration Committee (CIBRC), Dept. of Agriculture (Govt. of West Bengal).
- **Market Prices:** Agmarknet / Open Government Data Platform India (`data.gov.in`). Verify current terms of use and attribution requirements before commercial redistribution.
- **Weather:** Open-Meteo API.

---

## Privacy Statement

- When live AI is configured, uploaded leaf images (without EXIF if compressed client-side), optional crop hints, and assistant chat messages are sent server-side to the Google Gemini API for inference.
- When Supabase is configured, authenticated farmer profiles, diagnosis records, feedback, saved search history, and chat conversations are stored in PostgreSQL under Row Level Security; leaf images uploaded to storage are kept in a private per-user bucket (`crop-scans`).
- Production logs (`src/lib/logger.ts`) automatically redact API keys, JWTs, emails, phone numbers, prompts, and base64 image payloads.

---

## Known Limitations

- In-memory rate limiting and mandi caching are scoped per serverless instance and reset on cold starts; use Redis/KV for strict multi-region production enforcement.
- Live AI diagnosis and live mandi prices require network access and valid API keys.
- Offline mode provides the static shell, cached assets, and fallback screen only.

---

## License

MIT — see [LICENSE](LICENSE).

