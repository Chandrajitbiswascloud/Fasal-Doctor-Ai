# Mandi Price API Setup Guide — Data.gov.in & Agmarknet

Fasal Doctor (ফসল ডাক্তার) integrates live daily agricultural commodity trading prices from **Agmarknet** via the **Open Government Data (OGD) Platform India (data.gov.in)**.

This document describes how to configure live mandi price streaming or work with the verified benchmark archive provider.

---

## 1. Official Dataset Details

- **Dataset**: Current Daily Price of Various Commodities from Various Markets (Mandi)
- **Ministry**: Ministry of Agriculture and Farmers Welfare, Government of India
- **Department**: Directorate of Marketing & Inspection (DMI)
- **Portal**: [https://data.gov.in/](https://data.gov.in/)
- **Resource ID**: `9ef84268-d588-465a-a308-a864a43d0070`
- **Data Refresh**: Daily (Typically updated by 2:00 PM - 5:00 PM IST as mandis close transactions)

---

## 2. Obtaining an API Key

1. Visit [https://data.gov.in/](https://data.gov.in/) and register for a free citizen/developer account.
2. Verify your email address and log in.
3. Navigate to **My Account** -> **API Keys**.
4. Generate a new API Key for the OGD platform.
5. Search for the catalog "Current Daily Price of Various Commodities from Various Markets (Mandi)".
6. Your API Key is a 50+ character alphanumeric string (e.g., `579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b`).

---

## 3. Configuring the Application

Open or create `.env.local` inside `fasal-doctor/`:

```env
# Google Gemini Vision
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-3.8-flash

# National Mandi Price API (Agmarknet / Open Government Data Platform India)
DATA_GOV_IN_API_KEY=your-data-gov-in-api-key-here
```

Restart the Next.js development server:

```bash
npm run dev
```

---

## 4. Provider Architecture & Fallback Behavior

Fasal Doctor uses an extensible provider pattern (`IMarketDataProvider`):

```mermaid
flowchart TD
    Client["Client Request (/api/mandi)"] --> CacheCheck{"In-Memory TTL Cache?"}
    CacheCheck -- Hit --> ReturnCached["Return Cached Records (TTL 15m/6h)"]
    CacheCheck -- Miss --> CheckKey{"DATA_GOV_IN_API_KEY Configured?"}
    CheckKey -- Yes --> DataGovProvider["DataGovInMandiProvider (10s Timeout)"]
    DataGovProvider -- Success --> SaveCache["Cache in Memory & market_cache"]
    SaveCache --> ReturnLive["Return Live APMC Records (isLive: true)"]
    DataGovProvider -- Timeout/Fail --> BenchmarkProvider
    CheckKey -- No --> BenchmarkProvider["VerifiedBenchmarkProvider (West Bengal Archive)"]
    BenchmarkProvider --> ReturnBenchmark["Return Verified Benchmarks (isLive: false)"]
```

### Safety & Integrity Guarantees (Rule 9 & Rule 19)
- **Never Fabricate Live Prices**: If the live API is unreachable or unconfigured, the response explicitly sets `isLiveFeed: false` and badges the data as `যাচাইকৃত বেঞ্চমার্ক (Benchmark Archive)`.
- **Data Freshness Tracking**:
  - `today`: Arrival date matches current IST calendar date.
  - `yesterday`: Arrival date is within 24 hours.
  - `recent`: Arrival date is within 2-4 days.
  - `stale`: Arrival date is older than 4 days.
  - `benchmark_archive`: Verified archive dataset.

