# Database Design & Schema Specification — Fasal Doctor (ফসল ডাক্তার)

**Document Version:** 1.0.0  
**Database Engine:** PostgreSQL 15+ (Hosted on Supabase Cloud)  
**Security Model:** Row Level Security (RLS) with Principle of Least Privilege  

---

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    PROFILES ||--o{ SCAN_HISTORY : "performs"
    CROPS ||--|{ DISEASES : "afflicts"
    DISEASES ||--|{ TREATMENTS : "remedied_by"

    PROFILES {
        uuid id PK "references auth.users(id)"
        text full_name
        text phone_number
        text state
        text district
        text language_preference
        timestamptz created_at
        timestamptz updated_at
    }

    CROPS {
        uuid id PK
        text name_bn
        text name_hi
        text name_en
        text scientific_name
        text season
        text category
        text icon_name
        timestamptz created_at
    }

    DISEASES {
        uuid id PK
        uuid crop_id FK "references crops(id)"
        text name_bn
        text name_hi
        text name_en
        text pathogen_type
        text severity_level
        text symptoms_bn
        text symptoms_hi
        text symptoms_en
        text preventive_measures_bn
        text preventive_measures_hi
        text preventive_measures_en
        timestamptz created_at
    }

    TREATMENTS {
        uuid id PK
        uuid disease_id FK "references diseases(id)"
        text treatment_type "organic | chemical"
        text title_bn
        text title_hi
        text title_en
        text instructions_bn
        text instructions_hi
        text instructions_en
        text dosage
        int waiting_period_days
        text safety_precautions
        timestamptz created_at
    }

    MANDI_PRICES {
        uuid id PK
        text state
        text district
        text market
        text commodity
        text variety
        text grade
        date arrival_date
        numeric min_price
        numeric max_price
        numeric modal_price
        boolean is_live
        text source
        timestamptz created_at
    }

    SCAN_HISTORY {
        uuid id PK
        uuid user_id FK "nullable, references auth.users(id)"
        text crop_name
        text disease_name
        numeric confidence
        text severity
        text image_url
        text symptoms
        jsonb organic_treatment
        jsonb chemical_treatment
        text spray_advisory
        timestamptz created_at
    }
```

---

## 2. Table Schemas & Data Dictionaries

### 2.1 Table: `public.profiles`
Stores user profile information synced with Supabase Auth (`auth.users`).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | Primary Key, References `auth.users(id)` ON DELETE CASCADE | Unique Supabase Auth user ID |
| `full_name` | `TEXT` | NOT NULL | Farmer's name |
| `phone_number` | `TEXT` | Nullable | Contact number for Kisan alerts |
| `state` | `TEXT` | DEFAULT `'West Bengal'` | Farmer's state |
| `district` | `TEXT` | Nullable | Farmer's district (e.g. Hooghly, Burdwan) |
| `language_preference`| `TEXT` | DEFAULT `'bn'` | Preferred language (`'bn'`, `'hi'`, `'en'`) |
| `created_at` | `TIMESTAMPTZ`| DEFAULT `NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ`| DEFAULT `NOW()` | Last profile update timestamp |

### 2.2 Table: `public.crops`
Catalog of key agricultural crops cultivated in West Bengal and India.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | Primary Key, DEFAULT `uuid_generate_v4()` | Unique crop ID |
| `name_bn` | `TEXT` | NOT NULL | Bengali name (e.g. 'ধান (আমন/বোরো)') |
| `name_hi` | `TEXT` | NOT NULL | Hindi name (e.g. 'धान (चावल)') |
| `name_en` | `TEXT` | NOT NULL | English name (e.g. 'Paddy / Rice') |
| `scientific_name` | `TEXT` | Nullable | Botanical name (e.g. 'Oryza sativa') |
| `season` | `TEXT` | Check in Kharif, Rabi, Zaid, All Season | Cultivation season |
| `category` | `TEXT` | DEFAULT `'Field Crop'` | Crop category (Cereal, Tuber, Fiber) |
| `icon_name` | `TEXT` | Nullable | Lucide icon identifier |
| `created_at` | `TIMESTAMPTZ`| DEFAULT `NOW()` | Creation timestamp |

### 2.3 Table: `public.diseases`
Plant pathology taxonomy for crop diseases, vectors, and physiological disorders.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | Primary Key, DEFAULT `uuid_generate_v4()` | Unique disease identifier |
| `crop_id` | `UUID` | FK -> `public.crops(id)` ON DELETE CASCADE | Associated crop |
| `name_bn` | `TEXT` | NOT NULL | Bengali disease name |
| `name_hi` | `TEXT` | NOT NULL | Hindi disease name |
| `name_en` | `TEXT` | NOT NULL | English disease name |
| `pathogen_type` | `TEXT` | `fungal`, `bacterial`, `viral`, `pest`, `deficiency` | Etiological agent classification |
| `severity_level` | `TEXT` | `low`, `moderate`, `high`, `critical` | Default risk severity |
| `symptoms_bn` | `TEXT` | NOT NULL | Field diagnostic symptoms in Bengali |
| `symptoms_hi` | `TEXT` | NOT NULL | Symptoms in Hindi |
| `symptoms_en` | `TEXT` | NOT NULL | Symptoms in English |
| `preventive_measures_bn` | `TEXT` | Nullable | Cultural/preventive practices in Bengali |
| `preventive_measures_hi` | `TEXT` | Nullable | Cultural/preventive practices in Hindi |
| `preventive_measures_en` | `TEXT` | Nullable | Cultural/preventive practices in English |
| `created_at` | `TIMESTAMPTZ`| DEFAULT `NOW()` | Timestamp |

### 2.4 Table: `public.treatments`
Scientific treatments certified by BCKV, ICAR, and State Department of Agriculture.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | Primary Key, DEFAULT `uuid_generate_v4()` | Unique treatment identifier |
| `disease_id` | `UUID` | FK -> `public.diseases(id)` ON DELETE CASCADE | Associated disease |
| `treatment_type` | `TEXT` | CHECK in `'organic'`, `'chemical'` | Remedy category |
| `title_bn` | `TEXT` | NOT NULL | Remedy title in Bengali |
| `title_hi` | `TEXT` | NOT NULL | Remedy title in Hindi |
| `title_en` | `TEXT` | NOT NULL | Remedy title in English |
| `instructions_bn` | `TEXT` | NOT NULL | Step-by-step preparation & spray instructions in Bengali |
| `instructions_hi` | `TEXT` | NOT NULL | Instructions in Hindi |
| `instructions_en` | `TEXT` | NOT NULL | Instructions in English |
| `dosage` | `TEXT` | NOT NULL | Exact dosage (e.g. '2.5g / L water (500g / Acre)') |
| `waiting_period_days` | `INT` | DEFAULT `0`, Non-negative | Mandatory pre-harvest interval before crop consumption |
| `safety_precautions` | `TEXT` | Nullable | PPE notes (masks, gloves, non-target warnings) |
| `created_at` | `TIMESTAMPTZ`| DEFAULT `NOW()` | Timestamp |

### 2.5 Table: `public.mandi_prices`
Daily wholesale mandi arrivals and prices across regulated APMC markets.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | Primary Key, DEFAULT `uuid_generate_v4()` | Unique price record ID |
| `state` | `TEXT` | NOT NULL, DEFAULT `'West Bengal'` | State name |
| `district` | `TEXT` | NOT NULL | District (e.g. Hooghly, Burdwan) |
| `market` | `TEXT` | NOT NULL | Regulated Market / APMC Mandi |
| `commodity` | `TEXT` | NOT NULL | Commodity (Potato, Paddy, Jute) |
| `variety` | `TEXT` | DEFAULT `'Common'` | Variety (Jyoti, Swarna, TD-5) |
| `grade` | `TEXT` | DEFAULT `'FAQ'` | Quality Grade (Fair Average Quality) |
| `arrival_date` | `DATE` | NOT NULL | Market trade arrival date |
| `min_price` | `NUMERIC(10,2)`| NOT NULL, Non-negative | Minimum trade price (₹/Quintal) |
| `max_price` | `NUMERIC(10,2)`| NOT NULL, Non-negative | Maximum trade price (₹/Quintal) |
| `modal_price` | `NUMERIC(10,2)`| NOT NULL, Non-negative | Most frequent trade price (₹/Quintal) |
| `is_live` | `BOOLEAN` | DEFAULT `false` | True if live API feed, false if benchmark |
| `source` | `TEXT` | DEFAULT `'Agmarknet'` | Origin of market pricing record |
| `created_at` | `TIMESTAMPTZ`| DEFAULT `NOW()` | Timestamp |

### 2.6 Table: `public.scan_history`
Farmer leaf diagnosis records and generated treatment prescriptions.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | Primary Key, DEFAULT `uuid_generate_v4()` | Unique diagnosis scan ID |
| `user_id` | `UUID` | Nullable, FK -> `auth.users(id)` ON DELETE SET NULL | Authenticated user (null for guests) |
| `crop_name` | `TEXT` | NOT NULL | Crop diagnosed |
| `disease_name` | `TEXT` | NOT NULL | Identified disease or condition |
| `confidence` | `NUMERIC(5,2)`| NOT NULL (0 to 100) | AI confidence percentage |
| `severity` | `TEXT` | NOT NULL | `low`, `moderate`, `high`, `critical` |
| `image_url` | `TEXT` | Nullable | URL to stored photo in `crop-scans` bucket |
| `symptoms` | `TEXT` | Nullable | Symptoms observed |
| `organic_treatment` | `JSONB` | Nullable | Structured organic prescription guide |
| `chemical_treatment`| `JSONB` | Nullable | Structured chemical prescription guide |
| `spray_advisory` | `TEXT` | Nullable | Weather advisory advice recorded at scan time |
| `created_at` | `TIMESTAMPTZ`| DEFAULT `NOW()` | Diagnosis timestamp |

---

## 3. Database Indexes

```sql
-- Mandi price search performance
CREATE INDEX IF NOT EXISTS idx_mandi_state_dist ON public.mandi_prices(state, district);
CREATE INDEX IF NOT EXISTS idx_mandi_commodity ON public.mandi_prices(commodity);
CREATE INDEX IF NOT EXISTS idx_mandi_arrival_date ON public.mandi_prices(arrival_date DESC);

-- Diagnosis scan history queries
CREATE INDEX IF NOT EXISTS idx_scan_history_user ON public.scan_history(user_id, created_at DESC);

-- Crop & Disease relationship lookups
CREATE INDEX IF NOT EXISTS idx_diseases_crop_id ON public.diseases(crop_id);
CREATE INDEX IF NOT EXISTS idx_treatments_disease_id ON public.treatments(disease_id);
```

---

## 4. Row Level Security (RLS) Implementation

```sql
-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diseases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandi_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_history ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users can read and update their own profile only
CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- 2. Knowledge Tables: Public read access for all farmers
CREATE POLICY "Public read for crops" ON public.crops
    FOR SELECT USING (true);

CREATE POLICY "Public read for diseases" ON public.diseases
    FOR SELECT USING (true);

CREATE POLICY "Public read for treatments" ON public.treatments
    FOR SELECT USING (true);

CREATE POLICY "Public read for mandi prices" ON public.mandi_prices
    FOR SELECT USING (true);

-- 3. Scan History: Farmers can view their own scans; guests can access unauthenticated scans
CREATE POLICY "Users can read own scan history" ON public.scan_history
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert scan history" ON public.scan_history
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
```

---

## 5. Supabase Object Storage Architecture

### Bucket: `crop-scans`
- **Bucket Type**: Public read (CDN-cached image delivery), Authenticated & anonymous insert.
- **Allowed MIME Types**: `image/jpeg`, `image/png`, `image/webp`.
- **Max File Size**: 10 MB (client-side pre-compression ensures uploads are < 800 KB).
- **Storage Policies**:
  ```sql
  INSERT INTO storage.buckets (id, name, public)
  VALUES ('crop-scans', 'crop-scans', true)
  ON CONFLICT (id) DO NOTHING;

  CREATE POLICY "Public Access to Crop Leaf Scans"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'crop-scans');

  CREATE POLICY "Allow Uploads to Crop Leaf Scans"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'crop-scans');
  ```

