# Supabase Setup & Architecture Guide — Fasal Doctor (ফসল ডাক্তার)

**Document Version:** 1.0.0  
**Target Environment:** Supabase Cloud / Self-Hosted PostgreSQL  

---

## 1. Overview

Fasal Doctor utilizes Supabase for:
1. **PostgreSQL Database** with 8 core tables:
   - `profiles`: Farmer user profiles linked to Supabase Auth.
   - `crops`: Official crop taxonomy for West Bengal and India.
   - `diagnoses`: AI leaf diagnosis prescriptions (supporting both logged-in and guest users).
   - `diagnosis_feedback`: Farmer ground-truth verification of diagnosis accuracy.
   - `market_cache`: Agmarknet wholesale APMC mandi price arrivals and rates.
   - `market_search_history`: Search queries and commodity alerts per farmer.
   - `assistant_conversations`: "Krishi Sathi" chatbot conversational history.
   - `assistant_messages`: Granular chat logs.
2. **Supabase Auth**: Email/password, SMS/Phone OTP, session management, and password recovery.
3. **Supabase Storage**: `crop-scans` bucket with public read CDN and secure, size-restricted uploads.
4. **Row Level Security (RLS)**: Enforces complete multi-tenant isolation where farmers can only access their own data.

---

## 2. Configuration & Environment Variables

Copy `.env.example` to `.env.local` and configure your Supabase keys:

```bash
# Supabase Project URL (from Settings -> API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Supabase Anon Key (safe for browser bundle)
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY_HERE

# Supabase Service Role Key (NEVER expose to client; server-side migrations only)
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE
```

---

## 3. Applying Database Migrations

You can apply the migrations using either the **Supabase CLI** or the **Supabase SQL Editor**:

### Method A: Using Supabase CLI (Recommended)
```bash
# Link to your Supabase project
npx supabase link --project-ref your-project-ref

# Push migrations to remote database
npx supabase db push

# (Optional) Seed agricultural and mandi benchmark records
npx supabase db reset
```

### Method B: Using Supabase Web Dashboard SQL Editor
1. Log in to [Supabase Dashboard](https://supabase.com/dashboard).
2. Open your project and navigate to **SQL Editor**.
3. Copy and run the contents of `supabase/migrations/20261120000001_phase4_database_and_auth.sql`, followed by `supabase/migrations/20261120000003_rls_and_storage_hardening.sql`..
4. Copy and run the contents of [`supabase/seed.sql`](file:///d:/project%202/fasal-doctor/supabase/seed.sql).

---

## 4. Authentication Configuration

In the Supabase Dashboard under **Authentication -> Providers**:
1. **Email / Password**: Enable Email provider. Disable "Confirm Email" in local testing for immediate farmer login.
2. **Redirect URLs**: Set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs.
3. **Auto-Profile Trigger**: The migration automatically attaches a trigger `on_auth_user_created` to `auth.users`, provisioning a new record in `public.profiles` upon signup.

---

## 5. Storage Bucket Configuration

The migration automatically creates and configures the `crop-scans` storage bucket:
- **Bucket ID:** `crop-scans`
- **Public:** `true` (CDN-accelerated image delivery)
- **File Size Limit:** `10 MB` (10485760 bytes)
- **Allowed MIME Types:** `image/jpeg`, `image/png`, `image/webp`
- **Upload Policies:** Permitted for both authenticated farmers and guest visitors.

---

## 6. Guest Security & Rate Limits

- **Guest Access**: Smallholders can take up to 5 leaf diagnoses per day without registration.
- **Session Tracking**: Guest scans record an ephemeral `guest_session_id` to audit rate limits without capturing personal identitifiers (PII).
- **Incentive to Register**: Registered farmers gain unlimited saved field history, personalized bigha plot management, and real-time mandi SMS/WhatsApp alerts.

