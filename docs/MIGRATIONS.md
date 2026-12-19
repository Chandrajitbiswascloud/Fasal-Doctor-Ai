# Supabase Migration Order & Rollback Guide

## Migration Order

Apply migrations sequentially in your Supabase SQL Editor or via `supabase db push`:

1. `supabase/migrations/20261120000001_phase4_database_and_auth.sql`  
   Creates the 8 core tables (`profiles`, `crops`, `diagnoses`, `diagnosis_feedback`, `market_cache`, `market_search_history`, `assistant_conversations`, `assistant_messages`), indexes, triggers, baseline RLS policies, and the `crop-scans` storage bucket.
   > **Note:** `20261120000000_init_fasal_doctor.sql` is a legacy v0 schema with overlapping table names (`profiles`, `crops`) and different `CHECK` constraints. Do **not** run both `000000` and `000001` on a fresh database; use `000001` followed by `000003`.
2. `supabase/migrations/20261120000003_rls_and_storage_hardening.sql`  
   Pins `search_path = public` on `handle_new_user()`, tightens `diagnoses` and `diagnosis_feedback` RLS policies so guest rows are never readable across sessions, adds owner `DELETE` on `assistant_messages`, and locks down the `crop-scans` storage bucket as **private** with per-user folder path policies (`<auth.uid()>/<filename>`), 10 MB size cap, and JPEG/PNG/WebP MIME allowlist.
3. `supabase/seed.sql` *(Optional, sample/benchmark data only)*  
   Inserts deterministic demo crops, West Bengal benchmark mandi rates, and one clearly labeled demo diagnosis record. Contains zero real user data.

## Rollback Procedure

> **Warning:** Rolling back permanently deletes all stored Fasal Doctor tables, policies, trigger, and the `crop-scans` bucket. Back up production data first.

Execute `supabase/migrations/20261120000002_rollback.sql` in the Supabase SQL Editor. It drops storage policies, the `crop-scans` bucket, all 8 core tables in reverse dependency order, the `on_auth_user_created` trigger, and `public.handle_new_user()`.

## Service-Role Key Usage

- `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS and is **not** imported by any client component or API route at runtime in this codebase.
- It should be used strictly in server-side scripts/cron jobs that refresh `public.market_cache` (which intentionally grants public `SELECT` only).

## Serverless Rate Limiter & Cache Note

`src/lib/rate-limiter.ts` and `src/services/mandi-cache.ts` use in-memory maps. On serverless deployments (e.g., Vercel), state resets on cold starts and is scoped per instance. For strict global rate limiting across regions, replace the store with a shared Redis/KV service (such as Upstash Redis).
