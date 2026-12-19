-- ==============================================================================
-- Migration: 20261120000003_rls_and_storage_hardening.sql
-- Fasal Doctor (ফসল ডাক্তার) — RLS, Function & Storage Security Hardening
--
-- Fixes identified during security audit:
--   1. Pins search_path = public on SECURITY DEFINER function handle_new_user().
--   2. Prevents cross-user / cross-guest reading of anonymous diagnoses and feedback.
--   3. Tightens diagnoses INSERT policy for authenticated vs guest rows.
--   4. Enables DELETE on assistant_messages scoped to conversation owner.
--   5. Converts crop-scans bucket to private with per-user folder path RLS
--      (name prefix must equal auth.uid()::text) while retaining 10MB & MIME limits.
--   6. Ensures all 8 core tables have RLS explicitly enabled.
-- ==============================================================================

-- 1. Pin search_path on SECURITY DEFINER trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, phone_number, state, district, block, farm_size, language_preference)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'কৃষক বন্ধু (Farmer)'),
        NEW.phone,
        COALESCE(NEW.raw_user_meta_data->>'state', 'West Bengal'),
        NEW.raw_user_meta_data->>'district',
        NEW.raw_user_meta_data->>'block',
        NEW.raw_user_meta_data->>'farm_size',
        COALESCE(NEW.raw_user_meta_data->>'language_preference', 'bn')
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        updated_at = NOW();
    RETURN NEW;
END;
$$;

-- 2. Re-assert RLS enabled on all core tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnosis_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistant_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistant_messages ENABLE ROW LEVEL SECURITY;

-- 3. Tighten diagnoses policies (stop exposing all guest scans to everyone)
DROP POLICY IF EXISTS "Diagnoses: Read own or anonymous scans" ON public.diagnoses;
DROP POLICY IF EXISTS "Diagnoses: Read own or demo scans" ON public.diagnoses;
CREATE POLICY "Diagnoses: Read own or demo scans" ON public.diagnoses
    FOR SELECT USING (
        auth.uid() = user_id
        OR (user_id IS NULL AND guest_session_id = 'demo-guest-session')
    );

DROP POLICY IF EXISTS "Diagnoses: Insert permitted for auth and guest users" ON public.diagnoses;
CREATE POLICY "Diagnoses: Insert permitted for auth and guest users" ON public.diagnoses
    FOR INSERT WITH CHECK (
        (auth.uid() IS NOT NULL AND auth.uid() = user_id)
        OR (auth.uid() IS NULL AND user_id IS NULL AND guest_session_id IS NOT NULL)
    );

-- 4. Tighten diagnosis_feedback SELECT policy (do not leak anonymous notes)
DROP POLICY IF EXISTS "Feedback: Users can view their own feedback" ON public.diagnosis_feedback;
CREATE POLICY "Feedback: Users can view their own feedback" ON public.diagnosis_feedback
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Feedback: Anyone can insert feedback" ON public.diagnosis_feedback;
CREATE POLICY "Feedback: Anyone can insert feedback" ON public.diagnosis_feedback
    FOR INSERT WITH CHECK (
        (auth.uid() IS NOT NULL AND auth.uid() = user_id)
        OR (auth.uid() IS NULL AND user_id IS NULL)
    );

-- 5. Allow owners to delete messages inside their own conversations
DROP POLICY IF EXISTS "Assistant Messages: Users delete messages from own conversations" ON public.assistant_messages;
CREATE POLICY "Assistant Messages: Users delete messages from own conversations" ON public.assistant_messages
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.assistant_conversations
            WHERE id = assistant_messages.conversation_id
            AND user_id = auth.uid()
        )
    );

-- 6. Harden crop-scans storage bucket: private, 10MB cap, strict MIME allowlist, per-user path RLS
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'crop-scans',
    'crop-scans',
    false,
    10485760, -- 10 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Remove overly permissive legacy policies from 000000 and 000001
DROP POLICY IF EXISTS "Public Access to Crop Leaf Scans" ON storage.objects;
DROP POLICY IF EXISTS "Allow Uploads to Crop Leaf Scans" ON storage.objects;
DROP POLICY IF EXISTS "Public read crop scans" ON storage.objects;
DROP POLICY IF EXISTS "Allow upload crop scans" ON storage.objects;

DROP POLICY IF EXISTS "Crop Scans: Users read own folder" ON storage.objects;
CREATE POLICY "Crop Scans: Users read own folder" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'crop-scans'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Crop Scans: Users upload to own folder" ON storage.objects;
CREATE POLICY "Crop Scans: Users upload to own folder" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'crop-scans'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Crop Scans: Users delete from own folder" ON storage.objects;
CREATE POLICY "Crop Scans: Users delete from own folder" ON storage.objects
    FOR DELETE TO authenticated
    USING (
        bucket_id = 'crop-scans'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- Note: market_cache intentionally has only a public SELECT policy.
-- Writes to market_cache must happen server-side via SUPABASE_SERVICE_ROLE_KEY only.
