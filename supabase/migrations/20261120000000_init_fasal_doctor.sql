-- Fasal Doctor Initial Schema Migration (West Bengal & Multi-State Agriculture)
-- Profiles, Crops, Diseases, Treatments, Mandi Prices, Scan History, and Storage

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    state TEXT DEFAULT 'West Bengal',
    district TEXT,
    language_preference TEXT DEFAULT 'bn',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Crops Catalog (Bengali, Hindi, English)
CREATE TABLE IF NOT EXISTS public.crops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_bn TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    scientific_name TEXT,
    season TEXT CHECK (season IN ('Kharif (আমন/বর্ষা)', 'Rabi (বোরো/শীত)', 'Zaid (আউশ/গ্রীষ্ম)', 'All Season (সারাবছর)')),
    category TEXT DEFAULT 'Field Crop',
    icon_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Diseases Table
CREATE TABLE IF NOT EXISTS public.diseases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crop_id UUID REFERENCES public.crops(id) ON DELETE CASCADE,
    name_bn TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    pathogen_type TEXT CHECK (pathogen_type IN ('fungal', 'bacterial', 'viral', 'pest', 'deficiency')),
    severity_level TEXT CHECK (severity_level IN ('low', 'moderate', 'high', 'critical')),
    symptoms_bn TEXT NOT NULL,
    symptoms_hi TEXT NOT NULL,
    symptoms_en TEXT NOT NULL,
    preventive_measures_bn TEXT,
    preventive_measures_hi TEXT,
    preventive_measures_en TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Treatments Table (BCKV & ICAR Aligned)
CREATE TABLE IF NOT EXISTS public.treatments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    disease_id UUID REFERENCES public.diseases(id) ON DELETE CASCADE,
    treatment_type TEXT CHECK (treatment_type IN ('organic', 'chemical')),
    title_bn TEXT NOT NULL,
    title_hi TEXT NOT NULL,
    title_en TEXT NOT NULL,
    instructions_bn TEXT NOT NULL,
    instructions_hi TEXT NOT NULL,
    instructions_en TEXT NOT NULL,
    dosage TEXT NOT NULL,
    waiting_period_days INT DEFAULT 0,
    safety_precautions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Mandi Prices Table (Agmarknet / West Bengal APMC Markets)
CREATE TABLE IF NOT EXISTS public.mandi_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    state TEXT NOT NULL DEFAULT 'West Bengal',
    district TEXT NOT NULL,
    market TEXT NOT NULL,
    commodity TEXT NOT NULL,
    variety TEXT DEFAULT 'Common',
    grade TEXT DEFAULT 'FAQ',
    arrival_date DATE NOT NULL,
    min_price NUMERIC(10,2) NOT NULL,
    max_price NUMERIC(10,2) NOT NULL,
    modal_price NUMERIC(10,2) NOT NULL,
    is_live BOOLEAN DEFAULT false,
    source TEXT DEFAULT 'Agmarknet / West Bengal SAMB',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mandi_state_dist ON public.mandi_prices(state, district);
CREATE INDEX IF NOT EXISTS idx_mandi_commodity ON public.mandi_prices(commodity);
CREATE INDEX IF NOT EXISTS idx_mandi_arrival_date ON public.mandi_prices(arrival_date);

-- 6. Farmer Scan History
CREATE TABLE IF NOT EXISTS public.scan_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    crop_name TEXT NOT NULL,
    disease_name TEXT NOT NULL,
    confidence NUMERIC(5,2) NOT NULL,
    severity TEXT NOT NULL,
    image_url TEXT,
    symptoms TEXT,
    organic_treatment JSONB,
    chemical_treatment JSONB,
    spray_advisory TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diseases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandi_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Public read for crops" ON public.crops
    FOR SELECT USING (true);

CREATE POLICY "Public read for diseases" ON public.diseases
    FOR SELECT USING (true);

CREATE POLICY "Public read for treatments" ON public.treatments
    FOR SELECT USING (true);

CREATE POLICY "Public read for mandi prices" ON public.mandi_prices
    FOR SELECT USING (true);

CREATE POLICY "Users can read own scan history" ON public.scan_history
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert scan history" ON public.scan_history
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Supabase Storage Bucket Setup for Crop Scan Photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('crop-scans', 'crop-scans', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public Access to Crop Leaf Scans"
ON storage.objects FOR SELECT
USING (bucket_id = 'crop-scans');

CREATE POLICY "Allow Uploads to Crop Leaf Scans"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'crop-scans');
