# Security, Safety & Governance Plan — Fasal Doctor (ফসল ডাক্তার)

**Document Version:** 1.0.0  
**Status:** Approved for Implementation (Phase 1 Planning)  

---

## 1. Agricultural Safety & Ethical AI Principles

Agricultural technology directly affects farmer livelihoods, crop yield, and human health. Inappropriate chemical dosages or misdiagnosed pathogens can lead to crop devastation, groundwater toxicity, or human pesticide poisoning.

### Core Safety Rules (AGENTS.md Mandate):
1. **Zero Hallucination of Chemical Dosages**:
   - The application and AI model are strictly forbidden from generating speculative or unverified chemical concentrations, tank mixes, or active ingredients.
   - All chemical fungicides and insecticides must adhere to standards established by the **Central Insecticides Board & Registration Committee (CIB&RC)**, **ICAR**, and **Bidhan Chandra Krishi Viswavidyalaya (BCKV)**.
2. **Mandatory Dual-Track Treatment Options**:
   - Every identified condition must offer certified **Organic / Biological remedies** (e.g. *Trichoderma viride*, *Pseudomonas fluorescens*, cold-pressed Neem oil, sour buttermilk-cow urine spray) as safe, non-toxic alternatives to chemical intervention.
3. **Pre-Harvest Waiting Interval (PHI)**:
   - All chemical recommendations must explicitly state the mandatory waiting interval in days (`waiting_period_days`) between spraying and harvesting to prevent toxic chemical residues in human food chains.
4. **Honest Uncertainty Communication**:
   - Diagnoses are probabilistic. AI outputs must state a numerical confidence score (0–100%).
   - When confidence is below 60%, the app must display an amber alert advising the farmer not to take immediate chemical action and instead take physical plant samples to the nearest Block Assistant Director of Agriculture (ADA) or Krishi Vigyan Kendra (KVK).
5. **Farmer Helpline Integration**:
   - Every prescription card and footer must provide immediate access to the Government of India's toll-free Kisan Call Center: **1800-180-1551**.

---

## 2. Threat Modeling & Risk Matrix

| Threat ID | Threat Vector | Impact | Likelihood | Mitigation Strategy |
|---|---|---|---|---|
| **TH-1** | Leakage of Gemini or Supabase API keys to client-side bundles | Extreme | Medium | Enforce strict Next.js server runtime boundary. Environment variables without `NEXT_PUBLIC_` prefix are physically omitted from browser bundles. |
| **TH-2** | Malicious file upload (RCE / webshell masked as image) | High | Low | Client-side Canvas redraw strips EXIF/executable metadata; server validates MIME type against regex and size caps (<10MB); storage rejects executable extensions. |
| **TH-3** | Prompt injection via crafted leaf images or crop hints | Medium | Low | Sanitized crop hints via Zod regex; strict JSON schema output enforcement (`responseMimeType: "application/json"`) with post-parse Zod validation. |
| **TH-4** | Fabrication or distortion of APMC Mandi wholesale prices | High | Medium | Explicit data provenance tags (`isLive: true` vs `isLive: false`); zero synthetic or randomized price generation; verified benchmark fallback. |
| **TH-5** | Denial of Service (DoS) via repeated heavy image uploads | Medium | Medium | Client-side compression (<800KB); Next.js API route rate limiting; edge request size thresholds. |
| **TH-6** | Unauthorized reading or tampering with other farmers' diagnosis history | High | Low | Supabase Row Level Security (RLS) policies enforcing `auth.uid() = user_id`. |

---

## 3. Technical Security Controls

### 3.1 Server-Side Secret Management
- Secrets are defined exclusively in `.env.local` and runtime environment secrets:
  - `GEMINI_API_KEY`: Server-side only.
  - `SUPABASE_SERVICE_ROLE_KEY`: Server-side only.
  - `DATA_GOV_IN_API_KEY`: Server-side only.
- Only safe, public configuration keys carry the `NEXT_PUBLIC_` prefix (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_DEFAULT_LOCALE`).

### 3.2 Secure Image Processing Pipeline
```mermaid
flowchart LR
    Upload["Farmer Camera Photo (5-15MB)"] --> Canvas["Client HTML5 Canvas"]
    Canvas -->|Strip Metadata & Resize to 1200px| WebP["Sanitized WebP (<800KB)"]
    WebP --> Base64["Base64 String"]
    Base64 --> ZodCheck{"Zod Schema Validation"}
    ZodCheck -->|MIME & Size OK| ServerRoute["Next.js Route Handler"]
    ZodCheck -->|Invalid Type/Size| Reject["400 Bad Request"]
    ServerRoute --> CloudVision["Gemini Vision Engine"]
    ServerRoute --> StorageBucket["Supabase 'crop-scans' Bucket"]
```

### 3.3 Supabase Row Level Security (RLS)
- All PostgreSQL tables (`profiles`, `crops`, `diseases`, `treatments`, `mandi_prices`, `scan_history`) have RLS enabled by default.
- Public read access is limited exclusively to static agronomy knowledge tables and APMC prices.
- User scan records are isolated: farmers can only query rows where `auth.uid() = user_id`.

### 3.4 Content Security Policy (CSP) & Transport Security
- Production responses enforce strict HTTP headers:
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Content-Security-Policy`: Disallows unauthorized external scripts and restricts image sources to Supabase Storage and self.

---

## 4. Farmer Privacy & Data Minimization
1. **Anonymous Mode by Default**:
   - Farmers are never forced to register, enter phone numbers, or provide personal identities merely to diagnose a sick plant or check mandi prices.
2. **Ephemeral Geolocation**:
   - Agricultural weather uses browser GPS coordinates strictly client-side to calculate local spray safety. Coordinates are never permanently stored or shared with third parties.
3. **Data Retention**:
   - Leaf images in `crop-scans` are retained solely for farmer notebook history and agricultural research model calibration. Farmers may request scan deletion at any time.

