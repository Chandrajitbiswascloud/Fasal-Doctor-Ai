-- ==============================================================================
-- Rollback Script: 20261120000002_rollback.sql
-- Fasal Doctor (ফসল ডাক্তার)
-- Drops all Fasal Doctor tables, triggers, and functions in reverse dependency order.
-- WARNING: Executing this script will permanently delete all stored data.
-- ==============================================================================

-- 1. Drop Storage Policies & Bucket
DROP POLICY IF EXISTS "Crop Scans: Users delete from own folder" ON storage.objects;
DROP POLICY IF EXISTS "Crop Scans: Users upload to own folder" ON storage.objects;
DROP POLICY IF EXISTS "Crop Scans: Users read own folder" ON storage.objects;
DROP POLICY IF EXISTS "Allow upload crop scans" ON storage.objects;
DROP POLICY IF EXISTS "Public read crop scans" ON storage.objects;
DROP POLICY IF EXISTS "Allow Uploads to Crop Leaf Scans" ON storage.objects;
DROP POLICY IF EXISTS "Public Access to Crop Leaf Scans" ON storage.objects;
DELETE FROM storage.buckets WHERE id = 'crop-scans';

-- 2. Drop Assistant Tables & Policies
DROP TABLE IF EXISTS public.assistant_messages CASCADE;
DROP TABLE IF EXISTS public.assistant_conversations CASCADE;

-- 3. Drop Market Search & Cache Tables
DROP TABLE IF EXISTS public.market_search_history CASCADE;
DROP TABLE IF EXISTS public.market_cache CASCADE;

-- 4. Drop Diagnoses & Feedback Tables
DROP TABLE IF EXISTS public.diagnosis_feedback CASCADE;
DROP TABLE IF EXISTS public.diagnoses CASCADE;

-- 5. Drop Crops Taxonomy Table
DROP TABLE IF EXISTS public.crops CASCADE;

-- 6. Drop User Profiles Table & Auth Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP TABLE IF EXISTS public.profiles CASCADE;

