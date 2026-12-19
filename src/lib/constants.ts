import { CropSummary, DiagnosisResult } from "@/types/crop";

export const SUPPORTED_LANGUAGES = [
  { code: 'bn', label: 'বাংলা', englishName: 'Bengali' },
  { code: 'hi', label: 'हिंदी', englishName: 'Hindi' },
  { code: 'en', label: 'English', englishName: 'English' },
] as const;

export const POPULAR_CROPS: CropSummary[] = [
  {
    id: 'paddy-1',
    nameBn: 'ধান (আমন/বোরো)',
    nameHi: 'धान (चावल)',
    nameEn: 'Paddy / Rice',
    scientificName: 'Oryza sativa',
    season: 'Kharif / Rabi',
    category: 'Cereal',
    iconName: 'sprout',
  },
  {
    id: 'potato-2',
    nameBn: 'আলু (জ্যোতি/পোখরাজ)',
    nameHi: 'आलू',
    nameEn: 'Potato',
    scientificName: 'Solanum tuberosum',
    season: 'Rabi',
    category: 'Tuber',
    iconName: 'cookie',
  },
  {
    id: 'jute-3',
    nameBn: 'পাট (তোষা/সাদা)',
    nameHi: 'जूट / पटसन',
    nameEn: 'Jute',
    scientificName: 'Corchorus olitorius',
    season: 'Zaid / Summer',
    category: 'Fiber',
    iconName: 'sprout',
  },
  {
    id: 'brinjal-4',
    nameBn: 'বেগুন (মুকুটকেশী)',
    nameHi: 'बैंगन',
    nameEn: 'Brinjal (Eggplant)',
    scientificName: 'Solanum melongena',
    season: 'All Season',
    category: 'Vegetable',
    iconName: 'eggplant',
  },
  {
    id: 'mustard-5',
    nameBn: 'সরিষা',
    nameHi: 'सरसों',
    nameEn: 'Mustard',
    scientificName: 'Brassica juncea',
    season: 'Rabi',
    category: 'Oilseed',
    iconName: 'flower',
  },
  {
    id: 'chilli-6',
    nameBn: 'লঙ্কা',
    nameHi: 'मिर्च',
    nameEn: 'Chilli',
    scientificName: 'Capsicum annuum',
    season: 'All Season',
    category: 'Spice',
    iconName: 'flame',
  },
  {
    id: 'betel-7',
    nameBn: 'পান (মিঠা/বাংলা)',
    nameHi: 'पान',
    nameEn: 'Betel Vine',
    scientificName: 'Piper betle',
    season: 'All Season',
    category: 'Cash Crop',
    iconName: 'leaf',
  },
];

export const MOCK_DIAGNOSIS_SAMPLE: DiagnosisResult = {
  id: 'sample-scan-wb-1',
  crop: {
    name: 'আলু (Potato)',
    scientificName: 'Solanum tuberosum',
    variety: 'কুফরি জ্যোতি (Kufri Jyoti)',
  },
  condition: {
    isHealthy: false,
    diseaseName: 'আলুর নাবি ধসা রোগ (Late Blight)',
    scientificName: 'Phytophthora infestans',
    pathogenType: 'fungal',
    severity: 'critical',
    confidence: 94.5,
  },
  differentialDiagnoses: [
    {
      diseaseName: 'আগাম ধসা রোগ (Early Blight)',
      scientificName: 'Alternaria solani',
      probability: 15,
      distinctionFactor: 'এককেন্দ্রিক বলয় (Concentric rings/target spots) থাকে, নাবি ধসায় জলছাপ ভেজা দ্রুত বর্ধনশীল দাগ থাকে।',
    },
    {
      diseaseName: 'ম্যাগনেসিয়াম অভাবজনিত পাতা পোড়া (Magnesium Deficiency)',
      probability: 5,
      distinctionFactor: 'শিরামধ্যবর্তী হলুদ দাগ দেখা যায়, কোনো ছত্রাকীয় সাদা তুলোর মতো বৃদ্ধি থাকে না।',
    },
  ],
  explanation: 'কুফরি জ্যোতি জাতের আলুর পাতায় জলছাপ ভেজা কালচে-বাদামি ক্ষত এবং উচ্চ আপেক্ষিক আর্দ্রতায় পাতার নিচের অংশে ছত্রাকের সাদা তুলোর মতো স্পোরের উপস্থিতি নিশ্চিত করে এটি Phytophthora infestans জনিত নাবি ধসা।',
  immediateActions: [
    'মাঠে অবিলম্বে ওভারহেড স্প্রিংকলার বা প্লাবন সেচ দেওয়া বন্ধ রাখুন।',
    'মারাত্মক আক্রান্ত গাছ বা ডালপালা সাবধানে উপড়ে মাঠের বাইরে মাটির নিচে পুঁতে ফেলুন।',
    'কুয়াশাচ্ছন্ন সকালে গাছে হাত দেওয়া বা কাজ করা থেকে বিরত থাকুন যাতে স্পোর না ছড়ায়।',
  ],
  symptoms: [
    'পাতার ডগায় ও কিনারায় জলছাপ ভেজা দাগ যা দ্রুত কালচে-বাদামি রঙ ধারণ করছে (Water-soaked dark lesions)',
    'ঘন কুয়াশাচ্ছন্ন আবহাওয়ায় পাতার নিচের অংশে সাদা তুলোর মতো ছত্রাক লক্ষ্যণীয় (White fungal downy growth on underside)',
    'আক্রান্ত পাতা দ্রুত পচে খসে পড়ছে এবং কাণ্ডেও কালচে দাগ ছড়াচ্ছে',
  ],
  causes: [
    'Phytophthora infestans ছত্রাকের সংক্রমণ কুয়াশা ও ঠান্ডা আর্দ্র আবহাওয়ায় অতি দ্রুত বিস্তার লাভ করে',
    'বাতাসে আপেক্ষিক আর্দ্রতা ৮৫%-এর বেশি এবং তাপমাত্রা ১০-১৮ ডিগ্রি সেলসিয়াসের অনুকূল পরিবেশ',
  ],
  treatments: {
    organic: [
      {
        title: 'ট্রাইকোডার্মা ভিরিডি ও নিম তেলের প্রতিরোধক স্প্রে (Trichoderma viride + Neem)',
        instructions: '১০ লিটার জলে ট্রাইকোডার্মা ভিরিডি ৫০ গ্রাম এবং নিম তেল ৩০ মিলি গুলে বিকেলে পাতার উভয় পিঠে স্প্রে করুন।',
        dosage: '৫ গ্রাম / লিটার জল (Trichoderma viride 5g/L + Neem Oil 3ml/L)',
        safety: 'সম্পূর্ণ জৈব ও বিষমুক্ত। উপকারী পতঙ্গের ক্ষতি করে না।',
        waitingPeriodDays: 0,
      },
    ],
    chemical: [
      {
        title: 'মেটালাক্সিল ৮% + ম্যানকোজেব ৬৪% ডব্লিউপি (Metalaxyl + Mancozeb / Ridomil Gold)',
        instructions: 'রোগের লক্ষণ দেখা মাত্র প্রতি লিটার জলে ২ থেকে ২.৫ গ্রাম হারে গুলে পুরো গাছে কুয়াশা কাটার পর স্প্রে করুন। ৭-১০ দিন পর প্রয়োজনে দ্বিতীয় স্প্রে দিন।',
        dosage: '২.৫ গ্রাম প্রতি লিটার জল (৫০০ গ্রাম / ২০০ লিটার জল প্রতি একরে)',
        safety: 'স্প্রে করার সময় মুখে মাস্ক ও হাতে গ্লাভস পরুন। ফসল তোলার ১৪ দিন আগে কোনো রাসায়নিক স্প্রে করবেন না।',
        waitingPeriodDays: 14,
      },
    ],
    preventive: [
      'ঘন কুয়াশার দিনে সেচ দেওয়া সম্পূর্ণ বন্ধ রাখুন।',
      'আক্রান্ত গাছ তুলে ধ্বংস করুন যাতে সংলগ্ন গাছে স্পোর না ছড়ায়।',
      'জমিতে উপযুক্ত নিষ্কাশন ব্যবস্থা রাখুন যাতে জল জমে না থাকে।',
    ],
  },
  safetyInformation: [
    'রাসায়নিক স্প্রে করার সময় বাতাসের অনুকূলে দাঁড়িয়ে স্প্রে করুন, বাতাসের বিপরীতে কখনো নয়।',
    'স্প্রে মিশ্রণের খালি পাত্র বা প্যাকেট জমিতে বা পুকুরের জলে ফেলবেন না; মাটির নিচে পুঁতে ফেলুন।',
    'স্প্রে করার অন্তত ২৪ ঘণ্টা পর্যন্ত গবাদি পশুকে জমিতে ঘাস খেতে দেবেন না।',
  ],
  additionalInfoNeeded: {
    isAdequate: true,
    message: 'ছবিটি স্পষ্ট এবং রোগ নির্ণয়ের জন্য যথেষ্ট লক্ষণ দৃশ্যমান।',
    requestedPhotos: [],
    followUpQuestions: [
      'জমিতে কি অতিরিক্ত জল জমে থাকার লক্ষণ আছে?',
      'গত ৪৮ ঘণ্টায় কি কুয়াশা বা বৃষ্টির পর এই দাগ ছড়িয়েছে?',
    ],
  },
  sprayAdvisory: {
    recommendation: 'safe',
    reason: 'বাতাসের গতিবেগ অনুকূল (৬ কিমি/ঘণ্টা) এবং আগামী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা নেই। ওষুধ স্প্রে করার আদর্শ সময়।',
  },
  disclaimer: 'এটি এআই-ভিত্তিক রোগ নির্ণয় এবং চিকিৎসকের প্রেসক্রিপশনের বিকল্প নয়। তীব্র প্রাদুর্ভাবে অবিলম্বে আপনার ব্লকের সহ-কৃষি অধিকর্তা (ADA) অথবা স্থানীয় কৃষি বিজ্ঞান কেন্দ্রের (KVK) সাথে যোগাযোগ করুন।',
  scannedAt: new Date().toISOString(),
  isLiveVerified: false,
};
