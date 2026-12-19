# Implementation Plan & Engineering Roadmap — Fasal Doctor (ফসল ডাক্তার)

**Document Version:** 1.0.0  
**Methodology:** Phased Iterative Delivery with Strict Testing Gates  
**Status:** Phase 1 Complete; Ready for Phase 2 Execution  

---

## 1. Phased Delivery Roadmap

```mermaid
gantt
    title Fasal Doctor Engineering Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Planning
    PRD & Architecture Specifications :done, p1, 2026-11-20, 1d
    Database & Security Blueprint    :done, p2, 2026-11-20, 1d
    section Phase 2: Foundation
    Supabase Schema & Storage Bucket  :active, p3, 2026-11-21, 2d
    BCKV & Agmarknet Seed Ingestion  :active, p4, 2026-11-22, 1d
    section Phase 3: AI Engine
    Gemini Multimodal Vision Pipeline :p5, 2026-11-23, 2d
    Zod Input / Output Guardrails     :p6, 2026-11-24, 1d
    section Phase 4: Market & Weather
    Agmarknet Mandi Integration      :p7, 2026-11-25, 2d
    Open-Meteo Spray Decision Matrix  :p8, 2026-11-26, 1d
    section Phase 5: Frontend UI
    Mobile-First Scanner & Canvas     :p9, 2026-11-27, 2d
    Prescription Card & Bengali i18n  :p10, 2026-11-28, 2d
    section Phase 6: Verification
    Vitest Unit & Integration Tests   :p11, 2026-11-29, 2d
    Playwright Mobile E2E Suite       :p12, 2026-11-30, 1d
    section Phase 7: Deployment
    Vercel Production Deployment      :p13, 2026-12-01, 1d
```

---

## 2. Phase-by-Phase Task Breakdown & Acceptance Criteria

### Phase 1: Project Analysis & Technical Planning (Current Status: COMPLETED)
- **Deliverables**:
  - `docs/PRD.md`: Full product specification with user personas and West Bengal focus.
  - `docs/ARCHITECTURE.md`: Technical architecture and system diagrams.
  - `docs/DATABASE_DESIGN.md`: Complete ERD, schema dictionaries, RLS policies, storage bucket.
  - `docs/API_SPECIFICATION.md`: REST endpoints, Zod schemas, error envelopes.
  - `docs/IMPLEMENTATION_PLAN.md`: Phased engineering roadmap and milestones.
  - `docs/SECURITY_PLAN.md`: Threat model, safety protocols, secret management.
- **Acceptance Criteria**: All 6 architectural documents committed and cross-referenced in repository.

---

### Phase 2: Core Data Layer, Storage & Seed Knowledge
- **Tasks**:
  1. Provision Supabase PostgreSQL instance and execute `20261120000000_init_fasal_doctor.sql`.
  2. Create `crop-scans` public storage bucket with upload size limits and MIME restrictions.
  3. Load verified West Bengal agronomy seed data (`seed.sql`) covering:
     - 7 Target Crops (Paddy, Potato, Jute, Brinjal, Mustard, Chilli, Betel Vine).
     - Certified BCKV & ICAR organic bio-agents (*Trichoderma*, *Pseudomonas*, Neem oil) and chemical fungicides with exact dosages.
     - 8 Key West Bengal APMC Mandi benchmark records (Sheoraphuli, Mechogram, Katwa, Siliguri, etc.).
  4. Generate TypeScript database types (`npm run supabase:gen`).
- **Acceptance Criteria**: Database tables and storage buckets queryable via Supabase Client with active RLS.

---

### Phase 3: AI Diagnosis Engine & Zod Validation Guardrails
- **Tasks**:
  1. Implement `src/services/gemini.ts` using Google GenAI SDK and REST fallback.
  2. Implement structured prompt template with deterministic sampling (`temperature: 0.15`).
  3. Enforce runtime validation of AI response using `DiagnosisResultSchema`.
  4. Build defensive fallback simulation when `GEMINI_API_KEY` is unconfigured.
  5. Validate `POST /api/diagnose` route handler.
- **Acceptance Criteria**: Calling `/api/diagnose` with a valid leaf image returns structured JSON matching `DiagnosisResult` in `< 3.5 seconds`.

---

### Phase 4: Mandi Market Data & Agro-Weather Services
- **Tasks**:
  1. Implement `src/services/mandi.ts` querying Data.gov.in Agmarknet API when `DATA_GOV_IN_API_KEY` is present.
  2. Implement fallback to verified West Bengal APMC benchmarks when key is absent.
  3. Implement `src/services/weather.ts` calculating spray drift and rain washout risk from Open-Meteo.
  4. Expose `GET /api/mandi` and `GET /api/weather` endpoints.
- **Acceptance Criteria**: Mandi query filters by district and commodity; weather endpoint correctly flags high wind (>15 km/h) or rain as unsafe.

---

### Phase 5: Mobile-First Frontend, Bengali UI & Prescription Generator
- **Tasks**:
  1. Build client-side HTML5 Canvas compressor (`image-utils.ts`) reducing photos to `< 800 KB`.
  2. Build `CropScanner` component supporting both camera capture and gallery upload.
  3. Build `DiagnosisResultCard` rendering:
     - Severity badge, confidence rating.
     - Dual-track treatments (Certified Organic vs Chemical with Waiting Period).
     - Spray weather warning banner.
  4. Build `MandiPage` with district dropdown and commodity search.
  5. Ensure Bengali (বাংলা) is primary default with seamless switch to Hindi and English.
  6. Implement print styling (`@media print`) and WhatsApp Web Share API.
- **Acceptance Criteria**: Fully functional mobile UI tested on 360px–412px viewports (Android phone standards).

---

### Phase 6: Automated Testing & Verification Suite
- **Tasks**:
  1. Vitest unit tests for Zod schemas (`validation.test.ts`).
  2. Vitest unit tests for Mandi filtering and per-kg price calculations (`mandi.test.ts`).
  3. Vitest unit tests for agro-weather spray advisory decisions (`weather-advisory.test.ts`).
  4. Playwright mobile viewport E2E tests (`home.spec.ts`, `diagnose.spec.ts`).
- **Acceptance Criteria**: 100% of test suites pass cleanly without unhandled rejections or lint errors.

---

### Phase 7: Deployment & Production Readiness
- **Tasks**:
  1. Configure Vercel production deployment with environment variables.
  2. Enable HTTP Content Security Policy (CSP) and CORS restrictions.
  3. Audit Core Web Vitals (LCP < 2.0s, CLS < 0.05).
  4. Document manual key configuration steps for end users in `README.md`.
- **Acceptance Criteria**: Public production URL accessible with active SSL, zero console warnings.

---

## 3. External API Verification Status Matrix

| Integration | Credential Status | Local Test Strategy | Production Verification Step |
|---|---|---|---|
| **Google Gemini API** | Missing (Requires User Key) | Verified via mock simulation | User inputs key in `.env.local`; verify 200 OK on live leaf photo |
| **Data.gov.in Mandi API** | Missing (Requires User Key) | Verified via authentic WB APMC benchmarks | User inputs key; verify live Agmarknet JSON payload format |
| **Open-Meteo API** | Active (No key required) | Verified live with Gangetic plains lat/lon | Revalidate hourly cache and fallback logic |
| **Supabase Database & Storage** | Configured via local credentials | Schema migration syntax verified | Verify connection to live Supabase project URL |

---

## 4. Definition of Done (DoD)
A feature is considered **Done** only when:
1. Code is written in strict TypeScript without `any` bypasses.
2. Inputs and outputs pass Zod schema validation.
3. Relevant unit and integration tests pass in Vitest.
4. Mobile layout verified on small screen widths (360px–412px).
5. Agricultural recommendations strictly cite certified ICAR/BCKV standards.
6. Documentation is updated and changes summarized.

