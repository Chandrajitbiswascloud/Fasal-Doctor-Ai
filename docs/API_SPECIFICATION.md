# API Specification — Fasal Doctor (ফসল ডাক্তার)

**Document Version:** 1.0.0  
**Protocol:** HTTPS / RESTful JSON  
**Character Encoding:** UTF-8  
**Timestamp Format:** ISO 8601 Extended (`YYYY-MM-DDTHH:mm:ss.sssZ`)  

---

## 1. Global Conventions & Standard Error Envelope

All API routes return responses formatted in JSON. Non-200 responses follow the standard error envelope:

```json
{
  "error": "Human-readable error description in requested language",
  "code": "VALIDATION_ERROR | AI_TIMEOUT | RATE_LIMITED | INTERNAL_ERROR",
  "details": {
    "fieldErrors": {}
  }
}
```

---

## 2. Endpoints Specification

### 2.1 `POST /api/diagnose` — Visual Crop Disease Diagnosis

Performs multimodal AI leaf pathology analysis using Google Gemini Vision, validates input/output against Zod schemas, and asynchronously logs results to the Supabase database.

#### Request Headers
- `Content-Type: application/json`

#### Request Body Schema (Zod: `DiagnosisRequestSchema`)
| Field | Type | Required | Description | Example |
|---|---|---|---|---|
| `image` | `string` | **Yes** | Base64-encoded image string (min length: 10, max: 10MB) | `"/9j/4AAQSkZJRg..."` |
| `mimeType` | `string` | No (Default: `'image/jpeg'`) | MIME type (`image/jpeg`, `image/png`, `image/webp`) | `"image/jpeg"` |
| `cropHint` | `string` | No (Default: `""`) | Optional crop context to improve accuracy | `"Potato (আলু)"` |
| `language` | `enum` | No (Default: `'bn'`) | Target output language (`'bn'`, `'hi'`, `'en'`) | `"bn"` |

#### Sample Request Payload
```json
{
  "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "mimeType": "image/jpeg",
  "cropHint": "Potato",
  "language": "bn"
}
```

#### Successful Response: `200 OK`
```json
{
  "crop": {
    "name": "আলু (Potato)",
    "scientificName": "Solanum tuberosum"
  },
  "condition": {
    "isHealthy": false,
    "diseaseName": "আলুর নাবি ধসা রোগ (Late Blight)",
    "pathogenType": "fungal",
    "severity": "critical",
    "confidence": 94.5
  },
  "symptoms": [
    "পাতার ডগায় ও কিনারায় জলছাপ ভেজা দাগ যা দ্রুত কালচে-বাদামি রঙ ধারণ করছে",
    "ঘন কুয়াশাচ্ছন্ন আবহাওয়ায় পাতার নিচের অংশে সাদা তুলোর মতো ছত্রাক লক্ষ্যণীয়"
  ],
  "causes": [
    "Phytophthora infestans ছত্রাকের সংক্রমণ কুয়াশা ও ঠান্ডা আর্দ্র আবহাওয়ায় অতি দ্রুত বিস্তার লাভ করে"
  ],
  "treatments": {
    "organic": [
      {
        "title": "ট্রাইকোডার্মা ভিরিডি ও নিম তেলের প্রতিরোধক স্প্রে",
        "instructions": "১০ লিটার জলে ট্রাইকোডার্মা ভিরিডি ৫০ গ্রাম এবং নিম তেল ৩০ মিলি গুলে বিকেলে পাতার উভয় পিঠে স্প্রে করুন।",
        "dosage": "৫ গ্রাম / লিটার জল (Trichoderma 5g/L + Neem 3ml/L)",
        "safety": "সম্পূর্ণ জৈব ও বিষমুক্ত। উপকারী পতঙ্গের ক্ষতি করে না।",
        "waitingPeriodDays": 0
      }
    ],
    "chemical": [
      {
        "title": "মেটালাক্সিল ৮% + ম্যানকোজেব ৬৪% ডব্লিউপি (Ridomil Gold)",
        "instructions": "রোগের লক্ষণ দেখা মাত্র প্রতি লিটার জলে ২ থেকে ২.৫ গ্রাম হারে গুলে পুরো গাছে কুয়াশা কাটার পর স্প্রে করুন।",
        "dosage": "২.৫ গ্রাম প্রতি লিটার জল (৫০০ গ্রাম / ২০০ লিটার জল প্রতি একরে)",
        "safety": "স্প্রে করার সময় মুখে মাস্ক ও হাতে গ্লাভস পরুন। ফসল তোলার ১৪ দিন আগে কোনো রাসায়নিক স্প্রে করবেন না।",
        "waitingPeriodDays": 14
      }
    ],
    "preventive": [
      "ঘন কুয়াশার দিনে সেচ দেওয়া সম্পূর্ণ বন্ধ রাখুন।",
      "জমিতে উপযুক্ত নিষ্কাশন ব্যবস্থা রাখুন যাতে জল জমে না থাকে।"
    ]
  },
  "sprayAdvisory": {
    "recommendation": "safe",
    "reason": "বাতাসের গতিবেগ অনুকূল (৬ কিমি/ঘণ্টা) এবং আগামী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা নেই।"
  },
  "disclaimer": "এটি এআই-ভিত্তিক রোগ নির্ণয়। তীব্র প্রাদুর্ভাবে অবিলম্বে আপনার ব্লকের সহ-কৃষি অধিকর্তা (ADA) অথবা স্থানীয় কৃষি বিজ্ঞান কেন্দ্রের (KVK) সাথে যোগাযোগ করুন।",
  "scannedAt": "2026-11-20T16:45:00.000Z"
}
```

#### Error Response: `400 Bad Request`
```json
{
  "error": "Invalid diagnosis request payload",
  "details": {
    "mimeType": {
      "_errors": ["Only JPEG, PNG, or WEBP images are supported"]
    }
  }
}
```

---

### 2.2 `GET /api/mandi` — Wholesale Mandi Prices

Retrieves daily APMC market wholesale price arrivals across West Bengal regulated markets.

#### Query Parameters (Zod: `MandiQuerySchema`)
| Parameter | Type | Required | Default | Description | Example |
|---|---|---|---|---|---|
| `state` | `string` | No | `'West Bengal'` | Target Indian state | `"West Bengal"` |
| `district` | `string` | No | — | Filter by specific district | `"Hooghly"` |
| `commodity` | `string` | No | — | Filter by crop/commodity | `"Potato"` |
| `limit` | `number` | No | `30` | Number of records to return (1–100) | `10` |

#### Sample Request
```http
GET /api/mandi?district=Hooghly&commodity=Potato HTTP/1.1
Host: localhost:3000
```

#### Successful Response: `200 OK`
```json
{
  "records": [
    {
      "id": "wb-mandi-1",
      "state": "West Bengal",
      "district": "Hooghly",
      "market": "Sheoraphuli (শিওড়াফুলি)",
      "commodity": "Potato (আলু)",
      "variety": "Jyoti (জ্যোতি)",
      "grade": "FAQ",
      "arrivalDate": "2026-11-20",
      "minPrice": 1450,
      "maxPrice": 1620,
      "modalPrice": 1540,
      "pricePerKg": 15.4,
      "isLive": false,
      "source": "West Bengal State Agricultural Marketing Board / Agmarknet Benchmark"
    }
  ],
  "total": 1,
  "lastUpdated": "2026-11-20T16:45:00.000Z",
  "isLiveFeed": false,
  "notice": "Data.gov.in API key not configured. Displaying verified West Bengal Agmarknet benchmark APMC prices. Set DATA_GOV_IN_API_KEY in .env.local for live daily market updates."
}
```

---

### 2.3 `GET /api/weather` — Agricultural Spray Weather

Fetches micro-meteorology metrics and computes agronomic spray suitability.

#### Query Parameters
| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `lat` | `number` | No | `28.6139` | Latitude (defaults to West Bengal Gangetic plains) |
| `lon` | `number` | No | `77.2090` | Longitude |
| `location`| `string` | No | `"West Bengal Farm Zone"` | Location label |

#### Successful Response: `200 OK`
```json
{
  "forecast": {
    "location": "Hooghly Agricultural Zone, West Bengal",
    "temperature": 24.5,
    "humidity": 58,
    "windSpeed": 7.2,
    "rainProbability": 10,
    "weatherCode": 1,
    "conditionDescription": "Clear / Partly Cloudy",
    "isRainExpectedNext24h": false
  },
  "advisory": {
    "status": "ideal",
    "headline": "Ideal Conditions for Field Spraying",
    "reasons": [
      "Weather parameters (wind, humidity, temperature) are within optimal agronomy thresholds."
    ],
    "bestSprayWindow": "Early Morning (6:00 AM - 9:00 AM) or Late Afternoon (4:30 PM - 6:30 PM)",
    "tempStatus": "optimal",
    "windStatus": "favorable",
    "humidityStatus": "optimal"
  }
}
```

