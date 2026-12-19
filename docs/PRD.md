# Product Requirements Document (PRD) — Fasal Doctor (ফসল ডাক্তার)

**Document Version:** 1.0.0  
**Status:** Approved for Implementation (Phase 1 Planning)  
**Target Region:** West Bengal, India  
**Primary Language:** Bengali (বাংলা)  
**Supported Initial Languages:** Bengali (বাংলা), Hindi (हिंदी), English  

---

## 1. Executive Summary & Vision

**Fasal Doctor** is an AI-powered agricultural companion designed to empower smallholder farmers in West Bengal, India. By combining smartphone camera capabilities, Google Gemini Multimodal Vision AI, Bidhan Chandra Krishi Viswavidyalaya (BCKV) agronomy knowledge, and real-time Agmarknet wholesale mandi prices, Fasal Doctor provides:
1. **Instant, field-level crop disease diagnosis** from leaf photographs.
2. **Dual-track actionable prescriptions** featuring certified Organic (জৈবিক) and approved Chemical (রাসায়নিক) treatments with exact dosages, waiting intervals, and safety precautions.
3. **Agro-weather spray advisories** to eliminate chemical input wastage caused by rain washout or spray drift.
4. **Transparent APMC mandi wholesale prices** across West Bengal districts to protect farmers from middleman exploitation.

---

## 2. Problem Statement: Agriculture in West Bengal

1. **Catastrophic Crop Loss from Pathogen Outbreaks**:
   - In West Bengal, key cash and food crops such as Potato (Hooghly, Burdwan, Bankura) frequently suffer from Late Blight (*Phytophthora infestans*), while Paddy suffers from Bacterial Leaf Blight and Blast, wiping out up to 30–50% of seasonal yield within 48–72 hours of humid/foggy weather.
2. **Lack of Timely Extension Services**:
   - The ratio of Agricultural Extension Officers (Krishi Prajukti Sahayak / KPS) to farmers is less than 1:1,500. By the time a farmer travels to the block ADA (Assistant Director of Agriculture) office, disease progression is often irreversible.
3. **Pesticide Misuse & Input Cost Burden**:
   - Farmers routinely rely on pesticide dealers who often recommend expensive, inappropriate cocktail mixtures, leading to chemical resistance, soil degradation, and toxic chemical drift.
4. **Information Asymmetry in Mandi Prices**:
   - Smallholders sell produce at farm gates at distressed rates due to lack of immediate access to regulated APMC market arrivals and modal prices across neighboring markets.
5. **Language & Literacy Barriers**:
   - Most agtech tools are English-centric. Rural West Bengal farmers require intuitive, high-contrast visual workflows natively delivered in colloquial Bengali.

---

## 3. User Personas

### Persona 1: Subhasish Das (The Progressive Potato & Paddy Smallholder)
- **Age:** 44 years
- **Location:** Arambagh Block, Hooghly District, West Bengal
- **Landholding:** 2.5 Acres (Potato in Rabi season, Aman Paddy in Kharif)
- **Tech Literacy:** Moderate. Owns a budget 4G Android phone, actively uses WhatsApp and YouTube.
- **Language:** Bengali only.
- **Pain Point:** Terrified of Late Blight (*নাবি ধসা*) outbreaks during foggy December/January mornings. Frequently spends ₹3,000–₹5,000 on ineffective fungicides recommended by local shopkeepers.
- **Need from App:** Point camera at potato leaf, get immediate confirmation in Bengali whether it is Early or Late Blight, exact dosage of Metalaxyl/Mancozeb or Trichoderma, and whether the morning weather is safe for spraying.

### Persona 2: Anjali Soren (Tribal Vegetable & Mustard Cultivator)
- **Age:** 36 years
- **Location:** Khatra Block, Bankura District, West Bengal
- **Landholding:** 1.0 Acre (Brinjal, Mustard, Chilli, Pointed Gourd / পটল)
- **Tech Literacy:** Low. Struggles with dense text; depends on icons, visual cues, and audio.
- **Language:** Bengali (colloquial / rural dialect).
- **Pain Point:** Shoot & Fruit Borer in Brinjal (*ডগা ও ফল ছিদ্রকারী পোকা*) and aphids in Mustard. Prefers low-cost organic solutions (Neem oil, cow urine).
- **Need from App:** Clear pictorial steps, minimal text, prominent organic remedies with zero toxic residues.

### Persona 3: Dipankar Roy (Kisan Samity Member & Agri-Entrepreneur)
- **Age:** 29 years
- **Location:** Krishnanagar, Nadia District, West Bengal
- **Landholding:** 4.0 Acres (Jute, Paddy, Winter Vegetables)
- **Tech Literacy:** High. Uses mobile banking, checks Agmarknet on browser.
- **Language:** Bengali, Hindi, English.
- **Pain Point:** Sells Jute (TD-5) and Swarna Paddy to local *farias* (middlemen) who claim mandi prices have dropped in Kolkata/Kalyani.
- **Need from App:** Daily verified modal prices across Krishnanagar, Sheoraphuli, and Katwa mandis, price trends per quintal and per kg.

---

## 4. User Journeys

```mermaid
flowchart TD
    A["Farmer Opens Fasal Doctor (Default: Bengali)"] --> B{"Choose Primary Action"}
    
    %% Journey 1: Disease Diagnosis
    B -->|"Diagnose Crop / রোগ পরীক্ষা"| C["Capture / Upload Leaf Photo"]
    C --> D["Optional: Select Crop (e.g., Potato, Paddy)"]
    D --> E["Image Compressed & Sent to Gemini Vision"]
    E --> F["Prescription Card Generated"]
    F --> F1["Pathogen & Severity Rating"]
    F --> F2["Certified Organic Remedies (BCKV)"]
    F --> F3["Approved Chemical Treatment with Pre-harvest Waiting Period"]
    F --> F4["Agro-Weather Spray Advisory Check"]
    F --> G["Print / Share Prescription via WhatsApp"]
    
    %% Journey 2: Mandi Prices
    B -->|"Mandi Prices / মান্ডি দর"| H["Select West Bengal District & Crop"]
    H --> I["Display Verified Daily APMC Modal Rates"]
    I --> J["View Min, Max, Modal Price (₹/Quintal & ₹/Kg)"]
    
    %% Journey 3: Weather Spray Check
    B -->|"Spray Weather / আবহাওয়া"| K["Auto-detect Geolocation / Select District"]
    K --> L["Assess Wind Speed, Humidity & Rain Risk"]
    L --> M["Spray Recommendation: Ideal / Caution / Do Not Spray"]
```

---

## 5. Feature Requirements

### 5.1 FR-1: Multimodal Leaf Disease Diagnosis
- **FR-1.1**: The system must allow users to upload or capture live images of affected plant foliage using mobile cameras or file browsers.
- **FR-1.2**: Client-side canvas compression must compress images to `< 800 KB` WebP/JPEG before upload to preserve bandwidth on rural 3G/4G networks.
- **FR-1.3**: The backend must invoke the Google Gemini Multimodal Vision API with specialized agronomic prompting calibrated for West Bengal agro-climatic conditions.
- **FR-1.4**: Output must adhere strictly to a typed Zod schema validating crop species, pathogen type, disease name, severity level (`low`, `moderate`, `high`, `critical`), and confidence percentage (0–100%).
- **FR-1.5**: When confidence is below 60%, the app must explicitly communicate uncertainty and advise consulting the local Assistant Director of Agriculture (ADA) or Krishi Vigyan Kendra (KVK).

### 5.2 FR-2: Dual Treatment Prescription Engine
- **FR-2.1**: For every identified pathogen, provide dual treatment pathways:
  1. **Certified Organic Remedies (জৈবিক)**: Formulations, preparation methods, and bio-agents (e.g., *Trichoderma viride*, *Pseudomonas fluorescens*, cold-pressed Neem oil).
  2. **Approved Chemical Remedies (রাসায়নিক)**: Approved fungicides/insecticides based on ICAR and BCKV schedules (e.g., Metalaxyl + Mancozeb, Propiconazole, Copper Oxychloride, Chlorantraniliprole).
- **FR-2.2 (Safety Rule)**: Never fabricate chemical dosages. Every chemical recommendation must specify:
  - Exact dilution rate per liter of water (e.g., 2.5 g / L).
  - Target water volume per acre (e.g., 200 Liters / Acre).
  - Pre-harvest interval (waiting period in days before harvesting).
  - Required Personal Protective Equipment (gloves, mask).

### 5.3 FR-3: Mandi Price Intelligence
- **FR-3.1**: Display daily wholesale prices for major West Bengal APMC regulated markets (e.g., Sheoraphuli, Mechogram, Katwa, Siliguri, Krishnanagar, Malda, Uluberia).
- **FR-3.2**: Support multi-tier sourcing:
  - Primary: Live feed from Ministry of Agriculture & Farmers Welfare / Agmarknet via `data.gov.in` API.
  - Secondary / Benchmark: Verified benchmark database updated daily from State Agricultural Marketing Board reports.
- **FR-3.3 (Integrity Rule)**: Clearly display a badge distinguishing **Live APMC Feed** vs **Verified Benchmark Data**. Never invent random or fabricated market prices.
- **FR-3.4**: Display prices both in standard trade units (**₹ / Quintal**) and farmer retail reference units (**₹ / Kg**).

### 5.4 FR-4: Agro-Weather Spray Advisor
- **FR-4.1**: Integrate meteorological data (temperature, wind speed, relative humidity, rain probability) via Open-Meteo.
- **FR-4.2**: Evaluate agronomic thresholds:
  - *Temperature*: Optimal 15°C–28°C; Caution > 32°C (evaporation/phytotoxicity risk) or < 10°C (poor systemic uptake).
  - *Wind Speed*: Optimal 4–12 km/h; Unsafe > 15 km/h (severe spray drift to non-target areas).
  - *Rain Risk*: Unsafe if precipitation probability > 40% within next 24 hours (washout risk).
- **FR-4.3**: Provide actionable advice: **Ideal for Spraying**, **Spray with Caution**, or **Do Not Spray**.

### 5.5 FR-5: Multilingual Vernacular Localization
- **FR-5.1**: Bengali (বাংলা) is the primary default language.
- **FR-5.2**: Hindi (हिंदी) and English are fully supported with instant one-click toggle.
- **FR-5.3**: Translation state must be stored in `localStorage` and synced with user profile in Supabase when authenticated.

### 5.6 FR-6: Farm Records & Prescription Sharing
- **FR-6.1**: Farmers can view past diagnosis records in a chronological field notebook (`/history`).
- **FR-6.2**: Provide one-click Web Share API integration to share diagnosis summary and treatment prescription via WhatsApp.
- **FR-6.3**: Provide print-optimized CSS stylesheet for physical A4 prescription printouts.

---

## 6. Non-Functional Requirements (NFR)

| ID | Category | Requirement |
|---|---|---|
| **NFR-1** | Performance | Leaf scan to complete diagnosis result rendered within `< 3.5 seconds` on 4G connection. |
| **NFR-2** | Low-Bandwidth | Total initial page load payload `< 1.2 MB`; client-side image compression to `< 800 KB`. |
| **NFR-3** | Accessibility | High-contrast UI (WCAG AA compliant) with large touch targets (minimum 44x44 px) for outdoor sunlight visibility. |
| **NFR-4** | Security | Zero client-side API key exposure; Supabase Row Level Security (RLS) on all user tables; server-side Zod payload validation. |
| **NFR-5** | Reliability | 99.5% uptime; graceful degraded mode displaying authenticated cached benchmarks if external APIs are unreachable. |

---

## 7. MVP Scope Boundaries

### In-Scope (MVP Release)
- Full Next.js 15 App Router web application with mobile-first responsive layout.
- Gemini Multimodal Vision leaf scanner with Zod schema validation.
- West Bengal target crops: **Paddy (ধান), Potato (আলু), Jute (পাট), Brinjal (বেগুন), Mustard (সরিষা), Chilli (লঙ্কা), Betel Vine (পান)**.
- Certified ICAR & BCKV treatment regimens (Organic + Chemical).
- West Bengal APMC Mandi price directory for 10 core agricultural districts.
- Live Open-Meteo agro-weather spray advisor.
- Bengali primary locale with Hindi and English switching.
- Supabase PostgreSQL schema with RLS and `crop-scans` storage bucket.
- Vitest unit/integration test suite and Playwright E2E testing.

### Out-of-Scope (Post-MVP / Future Iterations)
- Commercial pesticide marketplace / direct e-commerce checkout.
- Satellite multispectral NDVI farm boundary mapping.
- Community discussion forum with social commenting.
- Native Bluetooth soil-testing IoT probe integration.

---

## 8. External APIs & Credential Matrix

| Service | Purpose | Credential Required | Verification Status | Fallback Behavior |
|---|---|---|---|---|
| **Google Gemini API** | Multimodal plant pathology visual diagnosis | `GEMINI_API_KEY` | **Requires User Key** (Unverified in local environment) | High-fidelity agricultural mock simulation with clear UI notification to configure key |
| **Data.gov.in / Agmarknet** | Live daily wholesale APMC mandi price feeds | `DATA_GOV_IN_API_KEY` | **Requires User Key** (Unverified in local environment) | Authentic verified West Bengal Agmarknet benchmark APMC records with transparent status badge |
| **Open-Meteo API** | Meteorological temperature, wind, humidity, rain forecast | None (Free open-access tier) | **Active & Functional** | Local microclimate simulation if network fails |
| **Supabase** | Cloud PostgreSQL, Auth, and Image Storage | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Configured via local mock/credentials** | Degrades to in-memory local state if offline |

---

## 9. Success Metrics & KPIs
- **Diagnosis Accuracy**: > 90% alignment with plant pathology benchmark control datasets.
- **Farmer Engagement**: Time-to-diagnosis under 30 seconds from opening application.
- **Safety Adherence**: 100% of chemical treatment recommendations include explicit waiting periods and protective equipment guidelines.
- **Mandi Transparency**: 100% of price cards indicate clear provenance (Live vs Benchmark).

