# Fasal Doctor (ফসল ডাক্তার) — Production Deployment & Operations Guide

This comprehensive guide details the step-by-step procedures for deploying, configuring, monitoring, backing up, and rolling back **Fasal Doctor (ফসল ডাক্তার)** in a production cloud environment.

---

## 1. Production Architecture Overview

```mermaid
graph TD
    Client["Farmer Mobile / Desktop Browser (PWA)"]
    DNS["Cloudflare / Custom Domain (HTTPS / HSTS)"]
    VercelEdge["Vercel Edge Network (Static Assets & CDN)"]
    VercelServerless["Vercel Serverless Functions (Next.js 15 App Router)"]
    SupabaseDB["Supabase PostgreSQL 15 (Mumbai / ap-south-1)"]
    SupabaseAuth["Supabase Auth (JWT & HttpOnly Cookies)"]
    SupabaseStorage["Supabase Storage (crop-scans bucket)"]
    GeminiAPI["Google AI Studio (Gemini 3.8 Flash Vision)"]
    AgmarknetAPI["Data.gov.in (APMC Mandi Price Feed)"]

    Client -->|HTTPS / TLS 1.3| DNS
    DNS --> VercelEdge
    VercelEdge -->|SSR & API Routes| VercelServerless
    VercelServerless -->|PostgREST / Parameterized SQL| SupabaseDB
    VercelServerless -->|Session Validation| SupabaseAuth
    VercelServerless -->|Image Storage| SupabaseStorage
    VercelServerless -->|Multimodal Leaf Diagnosis| GeminiAPI
    VercelServerless -->|Daily Wholesale Rates| AgmarknetAPI
```

---

## 2. External Credentials Checklist

Before beginning deployment, obtain the following production credentials:

| Service | Environment Variable | Purpose | How to Obtain | Required? |
|---|---|---|---|:---:|
| **Supabase** | `NEXT_PUBLIC_SUPABASE_URL` | Connects Next.js to database & auth | [Supabase Dashboard](https://supabase.com/dashboard) → Project Settings → API | **Yes** |
| **Supabase** | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client-safe public API access | Supabase Dashboard → Project Settings → API | **Yes** |
| **Supabase** | `SUPABASE_SERVICE_ROLE_KEY` | Server-side admin operations & seeding | Supabase Dashboard → Project Settings → API | **Yes** |
| **Google AI Studio** | `GEMINI_API_KEY` | Multimodal leaf diagnosis inference | [Google AI Studio](https://aistudio.google.com/app/apikey) | **Yes** (Runs verified reference fallback if missing) |
| **Data.gov.in** | `DATA_GOV_IN_API_KEY` | Live Agmarknet mandi rates across West Bengal | [Data.gov.in](https://data.gov.in/) Register API account | Optional (Serves SAMB benchmark if missing) |

---

## 3. Step-by-Step Supabase Production Setup

### 3.1 Create Supabase Project
1. Log in to [Supabase](https://supabase.com/).
2. Click **New Project**.
3. Choose **Region**: `ap-south-1 (Mumbai)` — **Crucial for low latency to Indian farmers**.
4. Generate a strong database password and store it in a secure password manager.

### 3.2 Execute Database Migrations
You can apply the migrations using either the Supabase CLI or the Supabase SQL Editor:

**Method A: Using Supabase CLI (Recommended)**
```bash
# Link your local workspace to your Supabase project
npx supabase link --project-ref <your-project-ref>

# Push the schema migrations to production
npx supabase db push
```

**Method B: Using Supabase SQL Editor**
1. Open your Supabase Dashboard → **SQL Editor** → **New Query**.
2. Open `supabase/migrations/20261120000001_phase4_database_and_auth.sql`, copy all contents, paste into the SQL Editor, and click **Run**.
3. Open `supabase/seed.sql`, copy all contents, paste into the SQL Editor, and click **Run** to populate initial crop taxonomy, benchmark mandi rates, and reference data.

### 3.3 Verify Storage Bucket & Policies
1. In the Supabase Dashboard, go to **Storage**.
2. Verify that the bucket named `crop-scans` has been created.
3. Verify settings:
   - **Public bucket**: `true`
   - **Max file size**: `10MB` (`10485760 bytes`)
   - **Allowed MIME types**: `image/jpeg`, `image/png`, `image/webp`
4. Verify RLS policies on `storage.objects`:
   - `Allow upload crop scans`: Permitted for `authenticated` and `anon` roles.
   - `Public read crop scans`: Allowed for public reads.

### 3.4 Configure Supabase Auth
1. Go to **Authentication** → **URL Configuration**.
2. Set **Site URL** to your production domain: `https://fasal-doctor.vercel.app` (or your custom domain).
3. Under **Redirect URLs**, add:
   - `https://fasal-doctor.vercel.app/auth/callback`
   - `http://localhost:3000/auth/callback` (for local development)

---

## 4. Step-by-Step Vercel Deployment

### 4.1 Deploy via Git Integration (Recommended)
1. Push your repository to GitHub, GitLab, or Bitbucket:
   ```bash
   git init
   git add .
   git commit -m "feat: complete production-ready Fasal Doctor platform"
   git remote add origin https://github.com/<your-username>/fasal-doctor.git
   git branch -M main
   git push -u origin main
   ```
2. Log in to [Vercel](https://vercel.com/) and click **Add New** → **Project**.
3. Import your `fasal-doctor` repository.
4. Framework Preset: **Next.js** (detected automatically).
5. Root Directory: `./` (or `fasal-doctor` if nested).
6. Build Command: `npm run build`
7. Output Directory: `.next`

### 4.2 Add Environment Variables in Vercel
In the Vercel Project Configuration screen under **Environment Variables**, add:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY_HERE
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
GEMINI_MODEL=gemini-3.8-flash
DATA_GOV_IN_API_KEY=<your-data-gov-key>
NEXT_PUBLIC_APP_URL=https://<your-project>.vercel.app
NEXT_PUBLIC_DEFAULT_LOCALE=bn
NEXT_PUBLIC_TARGET_STATE=West Bengal
LOG_LEVEL=info
```

Click **Deploy**. Vercel will build and provision your edge routing within 2 minutes.

### 4.3 Alternative: Deploy via Vercel CLI
```bash
# Install Vercel CLI globally
npm i -g vercel

# Authenticate with Vercel
vercel login

# Deploy to production with environment linking
vercel --prod
```

---

## 5. Domain Configuration & HTTPS

1. In the Vercel Dashboard, navigate to **Settings** → **Domains**.
2. Enter your custom domain (e.g. `fasaldoctor.in` or `krishidoctor.org`).
3. Add the DNS records provided by Vercel to your domain registrar (e.g., Cloudflare, GoDaddy, Namecheap):
   - **A Record**: `76.76.21.21` (apex domain)
   - **CNAME Record**: `cname.vercel-dns.com` (www subdomain)
4. Vercel automatically provisions and renews a free Let's Encrypt SSL/TLS certificate.
5. Strict Transport Security (HSTS) with preloading is enforced via `next.config.mjs` and `vercel.json`:
   ```
   Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
   ```

---

## 6. Health Checks & Production Monitoring

### 6.1 Automated Health Check Endpoint
Fasal Doctor exposes a production health check endpoint at `/api/health`:
- **Endpoint**: `https://<your-domain>/api/health`
- **Method**: `GET`
- **Response Format**:
  ```json
  {
    "status": "healthy",
    "app": "Fasal Doctor (ফসল ডাক্তার)",
    "version": "1.0.0",
    "uptimeSeconds": 1420,
    "timestamp": "2026-11-20T23:59:00.000Z",
    "responseTimeMs": 42,
    "environment": "production",
    "checks": {
      "ai_engine": {
        "status": "ok",
        "message": "Configured (gemini-3.8-flash)"
      },
      "database": {
        "status": "ok",
        "message": "Connected to Supabase PostgreSQL database"
      },
      "market_provider": {
        "status": "ok",
        "message": "Data.gov.in Agmarknet API configured"
      }
    }
  }
  ```

### 6.2 Uptime Monitoring Setup
Configure an external monitoring service (such as [BetterStack](https://betterstack.com/), [UptimeRobot](https://uptimerobot.com/), or [Cronitor](https://cronitor.io/)):
- **Monitor URL**: `https://<your-domain>/api/health`
- **Interval**: Every 60 seconds
- **Expected Status**: `200 OK`
- **Alert Channel**: WhatsApp / SMS / Email to DevOps team

---

## 7. Database Backup & Disaster Recovery Recommendations

### 7.1 Automated Cloud Backups (Supabase)
- **Supabase Pro/Team tier** automatically captures daily logical backups retained for 7 to 30 days.
- **Point-in-Time Recovery (PITR)**: Enable PITR in the Supabase Dashboard under Database → Backups. This allows restoring the database down to the exact second in the event of accidental data corruption.

### 7.2 Manual & Off-Site Disaster Recovery Backups (`pg_dump`)
For compliance and offline recovery, schedule a daily cron job to create a complete SQL snapshot and store it in an encrypted Amazon S3 or Google Cloud Storage cold bucket:

```bash
# Export complete database snapshot
PGPASSWORD="<your-database-password>" pg_dump \
  -h db.<your-project-ref>.supabase.co \
  -U postgres \
  -d postgres \
  -F c \
  -b \
  -v \
  -f "fasal_doctor_backup_$(date +%Y%m%d_%H%M%S).dump"

# Upload to secure offsite S3 bucket
aws s3 cp "fasal_doctor_backup_$(date +%Y%m%d_%H%M%S).dump" s3://fasal-doctor-backups-cold/
```

---

## 8. Rollback Procedures

### 8.1 Application Deployment Rollback (Instant)
If a newly deployed Vercel build exhibits an unforeseen regression:
1. Open the [Vercel Dashboard](https://vercel.com/) → Select your Project.
2. Click **Deployments**.
3. Locate the previous stable deployment.
4. Click the three dots (`...`) next to that deployment and select **Instant Rollback**.
5. Traffic will instantly route to the previous stable release with zero downtime.

Alternatively, roll back via Vercel CLI:
```bash
vercel rollback [deployment-id-or-url]
```

### 8.2 Database Schema Rollback
If a database migration must be rolled back:
1. Open the Supabase SQL Editor.
2. Load `supabase/migrations/20261120000002_rollback.sql`.
3. Review the drop sequence (tables, triggers, storage policies).
4. Execute the rollback script or restore the snapshot taken prior to migration using Supabase PITR.

