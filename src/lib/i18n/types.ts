export type SupportedLocale = "bn" | "hi" | "en";

export interface TranslationDictionary {
  // Brand & Metadata
  appName: string;
  appSubtitle: string;
  targetRegion: string;

  // Navigation
  navDashboard: string;
  navDiagnose: string;
  navMandi: string;
  navCrops: string;
  navAssistant: string;
  navWeather: string;
  navHistory: string;
  navProfile: string;
  navSettings: string;
  navLogin: string;
  navLogout: string;

  // Common Actions & Buttons
  btnSave: string;
  btnCancel: string;
  btnDelete: string;
  btnEdit: string;
  btnSearch: string;
  btnFilter: string;
  btnReset: string;
  btnPrint: string;
  btnShare: string;
  btnRetakePhoto: string;
  btnDiagnose: string;
  btnUploading: string;
  btnScanning: string;
  btnScanAnother: string;

  // Hero & Landing Page
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDesc: string;
  heroCtaDiagnose: string;
  heroCtaDashboard: string;
  heroCtaMandi: string;
  heroFeatAi: string;
  heroFeatDosage: string;
  heroFeatMandi: string;
  tickerWeatherTitle: string;
  tickerWeatherDesc: string;
  tickerMandiTitle: string;
  tickerMandiDesc: string;
  tickerAssistantTitle: string;
  tickerAssistantDesc: string;
  homeTargetCropsTitle: string;
  homeTargetCropsSubtitle: string;
  homeViewAll: string;
  homeFeature1Title: string;
  homeFeature1Desc: string;
  homeFeature2Title: string;
  homeFeature2Desc: string;
  homeFeature3Title: string;
  homeFeature3Desc: string;
  kisanHelplineTitle: string;
  kisanHelplineDesc: string;

  // Scanner & Plant Clinic
  scannerTitle: string;
  scannerSubtitle: string;
  uploadAreaTitle: string;
  uploadAreaSubtitle: string;
  btnUploadFile: string;
  btnCameraCapture: string;
  photoTipsTitle: string;
  tip1: string;
  tip2: string;
  tip3: string;
  tip4: string;
  cropSelectorLabel: string;
  allCrops: string;

  // Loading Steps
  loadingStep1: string;
  loadingStep2: string;
  loadingStep3: string;
  loadingStep4: string;

  // Prescription & Results
  resultsHeader: string;
  severityLabel: string;
  confidenceLabel: string;
  symptomsTitle: string;
  causesTitle: string;
  organicTreatmentsTitle: string;
  chemicalTreatmentsTitle: string;
  preventiveTitle: string;
  sprayAdvisoryTitle: string;
  bighaCalculatorTitle: string;
  bighaSelectorLabel: string;
  approxWaterLabel: string;
  waitingPeriodLabel: string;
  differentialDiagnosesTitle: string;
  immediateActionsTitle: string;
  safetyTitle: string;
  fieldQuestionsTitle: string;
  disclaimerTitle: string;
  disclaimerText: string;
  verifiedSourceBadge: string;
  lowConfidenceWarningTitle: string;
  lowConfidenceWarningDesc: string;
  diseaseScientificNameLabel: string;
  pathogenTypeLabel: string;
  scanTimeLabel: string;
  analysisLabel: string;
  immediateActionsHeader: string;
  organicTreatmentsHeader: string;
  chemicalTreatmentsHeader: string;
  preventiveHeader: string;
  safetyHeader: string;
  fieldChecklistHeader: string;
  verifiedCitationHeader: string;
  verifiedCitationDesc: string;
  askAssistantBtn: string;
  printPrescriptionBtn: string;
  shareWhatsappBtn: string;
  scanAnotherBtn: string;
  dosageLabel: string;
  waterEstimateLabel: string;
  waitingPeriodDaysLabel: string;
  questionLabel: string;
  retakePhotoBtn: string;
  reqPhotosTitle: string;

  // Mandi & Markets
  mandiTitle: string;
  mandiSubtitle: string;
  mandiStateLabel: string;
  mandiDistrictLabel: string;
  mandiCommodityPlaceholder: string;
  mandiMarketPlaceholder: string;
  modalPriceLabel: string;
  retailPriceApprox: string;
  minPriceLabel: string;
  maxPriceLabel: string;
  priceComparisonTitle: string;
  highestMarketLabel: string;
  lowestMarketLabel: string;
  priceSpreadLabel: string;
  averagePriceLabel: string;
  freshnessToday: string;
  freshnessYesterday: string;
  freshnessRecent: string;
  freshnessBenchmark: string;
  freshnessStale: string;
  mandiCacheTag: string;
  mandiBadge: string;
  mandiSource: string;
  mandiTotalRecords: string;
  mandiArrivalDate: string;
  mandiVariety: string;
  mandiSortDefault: string;
  mandiSortPriceDesc: string;
  mandiSortPriceAsc: string;
  mandiSortFreshness: string;
  mandiAllDistricts: string;

  // Weather & Agro-Meteorology
  weatherBadge: string;
  weatherTitle: string;
  weatherSubtitle: string;
  weatherIdeal: string;
  weatherCaution: string;
  weatherUnsafe: string;
  weatherTemp: string;
  weatherWind: string;
  weatherHumidity: string;
  weatherOptimalTemp: string;
  weatherWindDriftRisk: string;
  weatherFoliarCond: string;
  weatherAllCitiesTitle: string;
  weatherAllCitiesSubtitle: string;
  weatherSearchCity: string;
  weatherSelectCity: string;
  weatherRegionAll: string;
  weatherRegionWB: string;
  weatherRegionOther: string;

  // History & Records
  historyBadge: string;
  historyTitle: string;
  historySubtitle: string;
  historySearchPlaceholder: string;
  historyAllSeverities: string;
  historyAllPathogens: string;
  historyResetFilter: string;
  historyTotalRecords: string;
  historyLoading: string;
  historyEmptyTitle: string;
  historyEmptyDesc: string;

  // Forms & Profiles
  formFullName: string;
  formPhone: string;
  formDistrict: string;
  formBlock: string;
  formFarmSize: string;
  formPrimaryCrops: string;
  formEmail: string;
  formPassword: string;
  formConfirmPassword: string;
  guestBannerTitle: string;
  guestBannerDesc: string;
  verifiedFarmerBadge: string;
  guestFarmerBadge: string;

  // AI Assistant (Krishi Sathi)
  assistantTitle: string;
  assistantSubtitle: string;
  assistantPlaceholder: string;
  assistantSend: string;
  assistantSuggestedQuestions: string[];
  assistantActiveContext: string;
  assistantContextDesc: string;
  assistantClearChat: string;

  // Footer & Helplines
  footerDesc: string;
  footerHelplineTitle: string;
  footerCallCenter: string;
  footerHelplineDesc: string;
  footerSafetyTitle: string;
  footerSafetyDesc: string;
  footerCopyright: string;

  // Crop Directory
  cropEncyclopediaBadge: string;
  cropEncyclopediaTitle: string;
  cropEncyclopediaDesc: string;
  cropCommonStresses: string;
  btnDiagnoseCrop: string;

  // Errors & Alerts
  errorNetwork: string;
  errorInvalidImage: string;
  errorImageTooSmall: string;
  errorImageTooLarge: string;
  errorGeneral: string;
  errorRateLimit: string;
}
