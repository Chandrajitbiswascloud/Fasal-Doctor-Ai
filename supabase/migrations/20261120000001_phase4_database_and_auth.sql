-- ==============================================================================
-- Migration: 20261120000001_phase4_database_and_auth.sql
-- Fasal Doctor (ফসল ডাক্তার) — Phase 4 Complete Database Schema & Authentication
-- Tables:
--   1. profiles (Extended Farmer Profile linked to auth.users)
--   2. crops (West Bengal Crop Taxonomy & Seasons)
--   3. diagnoses (AI Leaf Diagnoses with Guest & Authenticated Support)
--   4. diagnosis_feedback (Farmer Accuracy & Treatment Feedback)
--   5. market_cache (Agmarknet & West Bengal APMC Price Cache)
--   6. market_search_history (User Mandi Search Queries)
--   7. assistant_conversations (Krishi Sathi Chat Sessions)
--   8. assistant_messages (Chat Message History)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    state TEXT NOT NULL DEFAULT 'West Bengal',
    district TEXT,
    block TEXT,
    farm_size TEXT,
    language_preference TEXT NOT NULL DEFAULT 'bn' CHECK (language_preference IN ('bn', 'hi', 'en')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger to auto-create profile on auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 2. CROPS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.crops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_bn TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    scientific_name TEXT,
    season TEXT CHECK (season IN ('Kharif', 'Rabi', 'Zaid', 'All Season', 'Kharif / Rabi')),
    category TEXT DEFAULT 'Field Crop',
    icon_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. DIAGNOSES TABLE (Supports Authenticated & Guest Users)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.diagnoses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    guest_session_id TEXT, -- Ephemeral client session ID for rate limiting guests
    crop_name TEXT NOT NULL,
    crop_scientific_name TEXT,
    disease_name TEXT NOT NULL,
    pathogen_type TEXT NOT NULL CHECK (pathogen_type IN ('fungal', 'bacterial', 'viral', 'pest', 'deficiency', 'healthy')),
    severity TEXT NOT NULL CHECK (severity IN ('low', 'moderate', 'high', 'critical')),
    confidence NUMERIC(5,2) NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
    image_url TEXT,
    symptoms TEXT[] DEFAULT '{}',
    causes TEXT[] DEFAULT '{}',
    organic_treatments JSONB DEFAULT '[]',
    chemical_treatments JSONB DEFAULT '[]',
    preventive_measures TEXT[] DEFAULT '{}',
    spray_advisory JSONB,
    disclaimer TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. DIAGNOSIS FEEDBACK TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.diagnosis_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    diagnosis_id UUID NOT NULL REFERENCES public.diagnoses(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_accurate BOOLEAN NOT NULL,
    farmer_notes TEXT,
    treatment_applied TEXT CHECK (treatment_applied IN ('organic', 'chemical', 'both', 'none', 'other')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. MARKET CACHE TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.market_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    state TEXT NOT NULL DEFAULT 'West Bengal',
    district TEXT NOT NULL,
    market TEXT NOT NULL,
    commodity TEXT NOT NULL,
    variety TEXT DEFAULT 'Common',
    grade TEXT DEFAULT 'FAQ',
    arrival_date DATE NOT NULL,
    min_price NUMERIC(10,2) NOT NULL CHECK (min_price >= 0),
    max_price NUMERIC(10,2) NOT NULL CHECK (max_price >= 0),
    modal_price NUMERIC(10,2) NOT NULL CHECK (modal_price >= 0),
    is_live BOOLEAN NOT NULL DEFAULT false,
    source TEXT NOT NULL DEFAULT 'Agmarknet / West Bengal SAMB',
    last_fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_market_commodity_date UNIQUE (state, district, market, commodity, arrival_date)
);

-- ------------------------------------------------------------------------------
-- 6. MARKET SEARCH HISTORY TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.market_search_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    search_query TEXT,
    district_filter TEXT,
    commodity_filter TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. ASSISTANT CONVERSATIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assistant_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'নতুন কথোপকথন (New Chat)',
    language TEXT NOT NULL DEFAULT 'bn' CHECK (language IN ('bn', 'hi', 'en')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 8. ASSISTANT MESSAGES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assistant_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES public.assistant_conversations(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant')),
    message_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE & QUERY OPTIMIZATION
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_diagnoses_user_created ON public.diagnoses(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_diagnoses_guest_session ON public.diagnoses(guest_session_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_diagnosis_feedback_diag_id ON public.diagnosis_feedback(diagnosis_id);
CREATE INDEX IF NOT EXISTS idx_market_cache_query ON public.market_cache(state, district, commodity, arrival_date DESC);
CREATE INDEX IF NOT EXISTS idx_market_search_user ON public.market_search_history(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assistant_conv_user ON public.assistant_conversations(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_assistant_msg_conv ON public.assistant_messages(conversation_id, created_at ASC);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all 8 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnosis_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistant_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistant_messages ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES POLICIES
CREATE POLICY "Profiles: Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Profiles: Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Profiles: Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- 2. CROPS POLICIES
CREATE POLICY "Crops: Public read-only access" ON public.crops
    FOR SELECT USING (true);

-- 3. DIAGNOSES POLICIES (Authenticated + Guest support)
CREATE POLICY "Diagnoses: Read own or anonymous scans" ON public.diagnoses
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Diagnoses: Insert permitted for auth and guest users" ON public.diagnoses
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Diagnoses: Users can update own diagnoses" ON public.diagnoses
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Diagnoses: Users can delete own diagnoses" ON public.diagnoses
    FOR DELETE USING (auth.uid() = user_id);

-- 4. DIAGNOSIS FEEDBACK POLICIES
CREATE POLICY "Feedback: Anyone can insert feedback" ON public.diagnosis_feedback
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Feedback: Users can view their own feedback" ON public.diagnosis_feedback
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

-- 5. MARKET CACHE POLICIES
CREATE POLICY "Market Cache: Public read-only access" ON public.market_cache
    FOR SELECT USING (true);

-- 6. MARKET SEARCH HISTORY POLICIES
CREATE POLICY "Market Search: Users manage own search history" ON public.market_search_history
    FOR ALL USING (auth.uid() = user_id);

-- 7. ASSISTANT CONVERSATIONS POLICIES
CREATE POLICY "Assistant Conversations: Users manage own conversations" ON public.assistant_conversations
    FOR ALL USING (auth.uid() = user_id);

-- 8. ASSISTANT MESSAGES POLICIES
CREATE POLICY "Assistant Messages: Users read messages from own conversations" ON public.assistant_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.assistant_conversations
            WHERE id = assistant_messages.conversation_id
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Assistant Messages: Users insert messages into own conversations" ON public.assistant_messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.assistant_conversations
            WHERE id = assistant_messages.conversation_id
            AND user_id = auth.uid()
        )
    );

-- ==============================================================================
-- STORAGE BUCKET & ACCESS POLICIES
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'crop-scans',
    'crop-scans',
    true,
    10485760, -- 10MB Limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage Policies
DROP POLICY IF EXISTS "Public read crop scans" ON storage.objects;
CREATE POLICY "Public read crop scans" ON storage.objects
    FOR SELECT USING (bucket_id = 'crop-scans');

DROP POLICY IF EXISTS "Allow upload crop scans" ON storage.objects;
CREATE POLICY "Allow upload crop scans" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'crop-scans'
        AND (auth.role() = 'authenticated' OR auth.role() = 'anon')
    );

