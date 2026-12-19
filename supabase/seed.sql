-- ==============================================================================
-- Fasal Doctor (ফসল ডাক্তার) — Sample & Benchmark Seed Data ONLY
-- Contains NO real user emails, phone numbers, credentials, or production data.
-- All UUIDs are deterministic demo identifiers.
-- ==============================================================================

-- 1. Insert West Bengal Crops
INSERT INTO public.crops (id, name_bn, name_hi, name_en, scientific_name, season, category, icon_name) VALUES
('11111111-1111-1111-1111-111111111111', 'ধান (আমন/বোরো)', 'धान (चावल)', 'Paddy / Rice', 'Oryza sativa', 'Kharif / Rabi', 'Cereal', 'sprout'),
('22222222-2222-2222-2222-222222222222', 'আলু (জ্যোতি/পোখরাজ)', 'आलू', 'Potato', 'Solanum tuberosum', 'Rabi', 'Tuber', 'cookie'),
('33333333-3333-3333-3333-333333333333', 'পাট (তোষা/সাদা)', 'जूट / पटसन', 'Jute', 'Corchorus olitorius', 'Zaid', 'Fiber', 'sprout'),
('44444444-4444-4444-4444-444444444444', 'বেগুন (মুকুটকেশী)', 'बैंगन', 'Brinjal (Eggplant)', 'Solanum melongena', 'All Season', 'Vegetable', 'eggplant'),
('55555555-5555-5555-5555-555555555555', 'সরিষা (হলুদ/রায়)', 'सरसों', 'Mustard', 'Brassica juncea', 'Rabi', 'Oilseed', 'flower'),
('66666666-6666-6666-6666-666666666666', 'লঙ্কা', 'मिर्च', 'Chilli', 'Capsicum annuum', 'All Season', 'Spice', 'flame'),
('77777777-7777-7777-7777-777777777777', 'পান (মিঠা/বাংলা)', 'पान', 'Betel Vine', 'Piper betle', 'All Season', 'Cash Crop', 'leaf')
ON CONFLICT (id) DO NOTHING;

-- 2. Insert Authentic Benchmark APMC Mandi Rates for West Bengal
INSERT INTO public.market_cache (
    state, district, market, commodity, variety, grade, arrival_date, min_price, max_price, modal_price, is_live, source
) VALUES
('West Bengal', 'Hooghly', 'Sheoraphuli (শিওড়াফুলি)', 'Potato (আলু)', 'Jyoti', 'FAQ', CURRENT_DATE, 1450, 1620, 1540, false, 'Agmarknet Benchmark (Hooghly SAMB)'),
('West Bengal', 'Burdwan', 'Katwa (কাটোয়া)', 'Paddy / Dhan (ধান)', 'Swarna (Common)', 'FAQ', CURRENT_DATE, 2183, 2300, 2250, false, 'Agmarknet Benchmark (MSP Reference)'),
('West Bengal', 'Nadia', 'Krishnanagar (কৃষ্ণনগর)', 'Jute (পাট)', 'TD-5 (Tossha)', 'FAQ', CURRENT_DATE, 5200, 5600, 5450, false, 'Agmarknet Benchmark (Jute Corporation)'),
('West Bengal', 'Purba Medinipur', 'Mechogram (মেচেদা)', 'Brinjal (বেগুন)', 'Local Muktakeshi', 'FAQ', CURRENT_DATE, 1800, 2400, 2100, false, 'Agmarknet Benchmark (Mechogram Market)'),
('West Bengal', 'Darjeeling', 'Siliguri (শিলিগুড়ি)', 'Tomato (টমেটো)', 'Hybrid', 'FAQ', CURRENT_DATE, 1200, 1600, 1400, false, 'Agmarknet Benchmark (Siliguri Regulated Market)'),
('West Bengal', 'Malda', 'English Bazar (ইংরেজ বাজার)', 'Mustard (সরিষা)', 'Yellow Mustard', 'FAQ', CURRENT_DATE, 5100, 5650, 5400, false, 'Agmarknet Benchmark (Malda APMC)'),
('West Bengal', 'Howrah', 'Uluberia (উলুবেড়িয়া)', 'Chilli (লঙ্কা)', 'Green Chilli', 'FAQ', CURRENT_DATE, 4500, 6000, 5200, false, 'Agmarknet Benchmark (Howrah Wholesale)'),
('West Bengal', 'Bankura', 'Kotulpur (কোতুলপুর)', 'Potato (আলু)', 'Pokhraj', 'FAQ', CURRENT_DATE, 1380, 1550, 1470, false, 'Kotulpur Regulated Market')
ON CONFLICT (state, district, market, commodity, arrival_date) DO NOTHING;

-- 3. Insert Initial Demonstrative Diagnoses (For Offline Reference & Demo)
INSERT INTO public.diagnoses (
    id, user_id, guest_session_id, crop_name, crop_scientific_name, disease_name, 
    pathogen_type, severity, confidence, image_url, symptoms, causes, 
    organic_treatments, chemical_treatments, preventive_measures, spray_advisory, disclaimer
) VALUES (
    'd1111111-2222-3333-4444-555555555555',
    NULL,
    'demo-guest-session',
    'আলু (Potato)',
    'Solanum tuberosum',
    'আলুর নাবি ধসা রোগ (Late Blight)',
    'fungal',
    'critical',
    94.5,
    NULL,
    ARRAY['পাতার ডগায় ও কিনারায় জলছাপ ভেজা দাগ', 'ঘন কুয়াশায় পাতার নিচে সাদা তুলোর মতো ছত্রাক'],
    ARRAY['Phytophthora infestans ছত্রাকের সংক্রমণ কুয়াশা ও ঠান্ডা আর্দ্র আবহাওয়ায় বিস্তার লাভ করে'],
    '[{"title": "ট্রাইকোডার্মা ভিরিডি ও নিম তেল", "dosage": "৫ গ্রাম / লিটার জল", "instructions": "১০ লিটার জলে ট্রাইকোডার্মা ৫০ গ্রাম ও নিম তেল ৩০ মিলি গুলে বিকেলে পাতার উভয় পিঠে স্প্রে করুন।"}]'::jsonb,
    '[{"title": "মেটালাক্সিল ৮% + ম্যানকোজেব ৬৪% ডব্লিউপি (Ridomil Gold)", "dosage": "২.৫ গ্রাম / লিটার জল", "waitingPeriodDays": 14, "instructions": "রোগের লক্ষণ দেখা মাত্র স্প্রে করুন। ফসল তোলার ১৪ দিন আগে কোনো রাসায়নিক স্প্রে করবেন না।"}]'::jsonb,
    ARRAY['ঘন কুয়াশার দিনে সেচ দেওয়া সম্পূর্ণ বন্ধ রাখুন', 'আক্রান্ত গাছ তুলে পুড়িয়ে ফেলুন'],
    '{"recommendation": "safe", "reason": "বাতাসের গতিবেগ অনুকূল (৬ কিমি/ঘ) এবং বৃষ্টির সম্ভাবনা নেই।"}'::jsonb,
    'এটি এআই-ভিত্তিক রোগ নির্ণয়। তীব্র প্রাদুর্ভাবে অবিলম্বে আপনার ব্লকের সহ-কৃষি অধিকর্তা (ADA) অথবা KVK-তে যোগাযোগ করুন।'
) ON CONFLICT (id) DO NOTHING;
