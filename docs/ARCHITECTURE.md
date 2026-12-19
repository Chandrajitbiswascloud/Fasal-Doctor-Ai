# System Architecture Document — Fasal Doctor (ফসল ডাক্তার)

**Document Version:** 1.0.0  
**Status:** Approved for Implementation (Phase 1 Planning)  

---

## 1. System Overview & Architecture Principles

Fasal Doctor is architected as an **offline-tolerant, mobile-first, serverless-ready web application** built with Next.js 15 App Router, TypeScript, Supabase, and Google Gemini AI.

### Architectural Principles:
1. **Server-Side Secret Isolation**: Critical secrets (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATA_GOV_IN_API_KEY`) are restricted exclusively to server-side Node runtime environments. Zero sensitive keys leak into client JS bundles.
2. **Defensive AI & Deterministic Validation**: All unstructured LLM/Vision outputs must pass strict runtime validation through Zod schemas before being rendered or persisted.
3. **Bandwidth-Conservative Edge Execution**: Agricultural users on 3G/4G connections must never upload 5–15 MB raw camera files. Client-side Canvas preprocessing compresses foliage images to `< 800 KB` prior to wire transmission.
4. **Graceful Degraded Tiering**: When third-party APIs (Gemini or Data.gov.in) encounter rate limits or missing credentials, the app gracefully degrades to authenticated benchmark data with clear transparency indicators.

---

## 2. High-Level System Architecture Diagram

```mermaid
graph TD
    subgraph Client["Mobile & Desktop Web Browser"]
        UI["Next.js Responsive UI (Tailwind CSS)"]
        Scanner["Camera / Leaf Scanner Component"]
        Canvas["Client-side HTML5 Canvas Compressor"]
        I18n["Bengali / Hindi / English Localization Hook"]
    end

    subgraph Server["Next.js 15 App Router (Server-side API Handlers)"]
        DiagAPI["/api/diagnose (POST)"]
        MandiAPI["/api/mandi (GET)"]
        WeatherAPI["/api/weather (GET)"]
        ZodVal["Zod Input / Output Validation Layer"]
        SecretMgr["Server Environment Secret Guard"]
    end

    subgraph External["External Cloud & AI Services"]
        Gemini["Google Gemini Multimodal Vision API (gemini-2.5-flash)"]
        Agmarknet["Data.gov.in National Mandi APMC Feed"]
        OpenMeteo["Open-Meteo Meteorological API"]
    end

    subgraph Supabase["Supabase Cloud Platform"]
        PG["PostgreSQL Database with Row Level Security (RLS)"]
        Storage["Supabase Storage (crop-scans S3-compatible Bucket)"]
        Auth["Supabase Authentication (SMS / Email OTP)"]
    end

    %% Client flows
    Scanner -->|Raw Photo| Canvas
    Canvas -->|Compressed Base64| UI
    UI -->|JSON Payload| DiagAPI
    UI -->|Query Filters| MandiAPI
    UI -->|Lat / Long| WeatherAPI

    %% Server flows
    DiagAPI --> ZodVal
    ZodVal --> SecretMgr
    SecretMgr -->|Authenticated Prompt| Gemini
    Gemini -->|Structured Diagnostic JSON| ZodVal
    ZodVal -->|Persist Scan History| PG
    DiagAPI -->|Store Leaf Image| Storage

    MandiAPI -->|Query Live APMC Feed| Agmarknet
    MandiAPI -.->|Fallback to Verified Benchmarks| PG

    WeatherAPI --> OpenMeteo
```

---

## 3. Frontend Architecture

### 3.1 Directory & Component Structure
```
src/
├── app/                      # Next.js App Router (Layouts, Pages, API Routes)
│   ├── layout.tsx            # Root Layout with Navbar, Footer, and Meta Tags
│   ├── page.tsx              # Landing Page with Quick Actions & West Bengal Crop Highlights
│   ├── diagnose/page.tsx     # Full-screen Camera & Image Leaf Scanner
│   ├── mandi/page.tsx        # District & Commodity Filterable Mandi Directory
│   ├── crops/page.tsx        # West Bengal Crop Disease Catalog
│   ├── weather/page.tsx      # Agricultural Spray Weather Planner
│   ├── history/page.tsx      # Farmer Field Notebook of Historical Diagnoses
│   └── globals.css           # Tailwind Base, Theme Colors, Print Stylesheet
├── components/               # React UI Components
│   ├── ui/                   # Reusable Primitive Components (Button, Card, Badge)
│   ├── navbar.tsx            # Navigation Header with Branding & Language Switcher
│   ├── footer.tsx            # Footer with Kisan Call Center Helpline & Disclaimers
│   ├── crop-scanner.tsx      # Drag & Drop and Camera Photo Interface
│   ├── diagnosis-result-card.tsx # Comprehensive Treatment Prescription Card
│   ├── mandi-card.tsx        # APMC Market Price Card (Modal, Min, Max, Per-Kg)
│   ├── weather-card.tsx      # Agro-Meteorology Spray Assessment Banner
│   └── language-selector.tsx # Language Switcher (Bengali, Hindi, English)
├── hooks/                    # Custom React State Hooks
│   ├── use-crop-scanner.ts   # Scanner state, file compression, API invocation
│   ├── use-translation.ts    # Reactive vernacular translation strings (Bengali default)
│   └── use-weather.ts        # Geolocation weather fetching & caching
└── utils/                    # Pure Client Utilities
    ├── cn.ts                 # Classname merger (clsx + tailwind-merge)
    ├── formatters.ts         # Currency (₹), localized dates, confidence badges
    └── image-utils.ts        # Canvas-based client-side image compression
```

### 3.2 State Management & Hook Design
- **Local Reactive State**: State is localized inside functional hooks (`useCropScanner`, `useWeather`) without heavyweight external state libraries (Redux/Zustand), maintaining zero bundle bloat.
- **Client-Side Image Preprocessing**:
  ```ts
  // image-utils.ts
  export async function compressImage(file: File, maxWidth = 1200, quality = 0.8): Promise<File>
  ```
  Scales large 4K smartphone photos down to `1200px` max dimension and re-encodes to `image/webp` (or `image/jpeg`), reducing payload from 8MB to ~350KB.

---

## 4. Backend Architecture & Route Handlers

### 4.1 Server Route Handlers
All API routes run in the Node.js / Edge runtime environment within `src/app/api/`:
- **`POST /api/diagnose`**: Accepts `{ image, mimeType, cropHint, language }`. Validates with `DiagnosisRequestSchema`. Invokes `diagnoseCropLeaf()`. Logs scan asynchronously to Supabase `scan_history`.
- **`GET /api/mandi`**: Accepts `?state=West+Bengal&district=Hooghly&commodity=Potato&limit=30`. Validates with `MandiQuerySchema`. Calls `fetchMandiPrices()`.
- **`GET /api/weather`**: Accepts `?lat=28.61&lon=77.20`. Fetches hourly rain, wind, temperature from Open-Meteo, calculates spray drift risk, and returns `SprayAdvisory`.

### 4.2 Zod Validation Layer
```mermaid
flowchart LR
    Request["Incoming HTTP Request"] --> ZodIn{"Zod Input Validation"}
    ZodIn -->|Valid| ServiceLayer["Service Execution (Gemini / Mandi / Weather)"]
    ZodIn -->|Invalid| ErrResp["400 Bad Request with Validation Details"]
    ServiceLayer --> ZodOut{"Zod Output Validation"}
    ZodOut -->|Valid| SuccessResp["200 OK JSON Response"]
    ZodOut -->|Invalid Format| Fallback["Defensive Fallback & Error Logger"]
```

---

## 5. External Integration Architectures

### 5.1 Google Gemini Multimodal Vision Pipeline
1. **Model Selection**: `gemini-2.5-flash` (or `gemini-1.5-flash`) for low latency (< 2.5s) and superior image visual understanding.
2. **Deterministic Sampling**: `temperature: 0.15` to ensure scientific reproducibility of chemical dosages and pathogen identification.
3. **Structured Agronomy Prompt**:
   - Instructs the model on West Bengal specific diseases (Late Blight, BLB, Jute Stem Rot).
   - Enforces dual treatment outputs: Certified Organic (BCKV aligned) vs Approved Chemical (ICAR/CIB&RC aligned).
   - Requires exact dosage per liter of water and pre-harvest waiting days.

### 5.2 Agmarknet Mandi Integration Pipeline
1. **Tier 1 (Live Data.gov.in API)**: If `DATA_GOV_IN_API_KEY` is present, queries `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070`.
2. **Tier 2 (Database Cached Feeds)**: Cached APMC records stored in Supabase `mandi_prices` table with a 24-hour TTL.
3. **Tier 3 (Verified Benchmarks)**: If API key is missing or external government endpoint is down, serves authentic historical benchmark records for 8 West Bengal wholesale mandis (Sheoraphuli, Mechogram, Katwa, Siliguri, Malda, etc.) with an explicit notice in the UI.

### 5.3 Agro-Weather Spray Decision Engine
- Evaluates:
  $$\text{Washout Risk} = (\text{Precipitation Chance} > 40\%) \lor (\text{Humidity} > 85\%)$$
  $$\text{Drift Risk} = (\text{Wind Speed} > 15 \text{ km/h})$$
  $$\text{Thermal Risk} = (\text{Temp} > 32^\circ\text{C}) \lor (\text{Temp} < 10^\circ\text{C})$$
- Generates `SprayConditionStatus: 'ideal' | 'caution' | 'unsafe'`.

---

## 6. Visual Leaf Diagnosis Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Farmer as Farmer (Mobile Web)
    participant UI as Crop Scanner UI
    participant Canvas as Client Canvas Compressor
    participant Route as Next.js API (/api/diagnose)
    participant Gemini as Google Gemini Vision API
    participant DB as Supabase PostgreSQL

    Farmer->>UI: Selects or captures leaf photo
    UI->>Canvas: Passes raw File
    Canvas-->>UI: Returns compressed WebP Base64 (< 800KB)
    Farmer->>UI: Taps "Diagnose Disease / রোগ পরীক্ষা"
    UI->>Route: POST /api/diagnose (image, mimeType, cropHint, language: 'bn')
    Note over Route: Validates payload with Zod
    Route->>Gemini: POST generateContent (Prompt + InlineData)
    Gemini-->>Route: JSON (Crop, Pathogen, Severity, Organic & Chemical Treatments)
    Note over Route: Validates AI output against DiagnosisResultSchema
    Route--)DB: Asynchronous INSERT into public.scan_history
    Route-->>UI: 200 OK with DiagnosisResult
    UI->>Farmer: Renders Prescription Card (Bengali primary)
```

---

## 7. Non-Functional Architecture & Resilience

1. **Client Performance**:
   - Next.js Turbopack / Webpack tree shaking.
   - Dynamic imports for print stylesheets and heavy SVG icons.
   - Core Web Vitals targets: LCP < 2.0s, CLS < 0.05, INP < 150ms.
2. **Offline-Tolerant Resilience**:
   - PWA caching for static crop guides and offline benchmark mandi prices.
   - Graceful fallback messaging with Kisan Call Center emergency hotline (`1800-180-1551`) in every error state.

