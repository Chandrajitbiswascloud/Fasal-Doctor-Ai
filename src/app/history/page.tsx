"use client";

import { useEffect, useState } from "react";
import { 
  fetchRecentScans, 
  deleteDiagnosisFromSupabase, 
  submitDiagnosisFeedback 
} from "@/services/supabase";
import { formatDateTime, formatConfidence, getSeverityColor, translateSeverity } from "@/utils/formatters";
import { 
  History, 
  Search, 
  Printer, 
  Trash2, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  MessageSquareQuote, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  X,
  ThumbsUp,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useTranslation } from "@/hooks/use-translation";

interface DiagnosisRecord {
  id: string;
  is_demo?: boolean;
  crop_name: string;
  crop_scientific_name?: string | null;
  disease_name: string;
  pathogen_type: "fungal" | "bacterial" | "viral" | "pest" | "deficiency" | "healthy";
  severity: "low" | "moderate" | "high" | "critical";
  confidence: number;
  image_url?: string | null;
  symptoms?: string[];
  causes?: string[];
  organic_treatments?: Array<{ title: string; dosage?: string; instructions?: string; safety?: string; waitingPeriodDays?: number }>;
  chemical_treatments?: Array<{ title: string; dosage?: string; instructions?: string; safety?: string; waitingPeriodDays?: number }>;
  preventive_measures?: string[];
  spray_advisory?: { recommendation?: "safe" | "caution" | "do_not_spray"; reason?: string };
  disclaimer?: string;
  created_at: string;
}

const ITEMS_PER_PAGE = 6;

export default function HistoryPage() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { toast } = useToast();

  const [scans, setScans] = useState<DiagnosisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [pathogenFilter, setPathogenFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [selectedRecord, setSelectedRecord] = useState<DiagnosisRecord | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<DiagnosisRecord | null>(null);
  const [feedbackRecord, setFeedbackRecord] = useState<DiagnosisRecord | null>(null);

  // Feedback form state
  const [isAccurate, setIsAccurate] = useState<boolean | null>(null);
  const [farmerNotes, setFarmerNotes] = useState("");
  const [treatmentApplied, setTreatmentApplied] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const DEMO_REFERENCE_SCANS: DiagnosisRecord[] = [
    {
      id: "sample-scan-1",
      is_demo: true,
      crop_name: locale === "en" ? "Potato" : locale === "hi" ? "आलू" : "আলু",
      crop_scientific_name: "Solanum tuberosum",
      disease_name: locale === "en" ? "Potato Late Blight" : locale === "hi" ? "आलू का पछेती झुलसा" : "আলুর নাবি ধসা",
      pathogen_type: "fungal",
      severity: "critical",
      confidence: 94.5,
      symptoms: [
        locale === "en" ? "Dark water-soaked lesions on leaf margins" : locale === "hi" ? "पत्तियों के किनारों पर गहरे पानीदार धब्बे" : "পাতার কিনারায় জলছাপ ভেজা কালচে দাগ",
        locale === "en" ? "White fungal downy growth on leaf undersides in high humidity" : locale === "hi" ? "अधिक नमी में पत्तियों के नीचे सफेद फफूंद" : "কুয়াশাচ্ছন্ন আর্দ্র আবহাওয়ায় পাতার নিচে সাদা তুলোর ন্যায় ছত্রাক"
      ],
      causes: ["Phytophthora infestans"],
      organic_treatments: [
        {
          title: "Trichoderma viride",
          dosage: locale === "en" ? "5g per liter water" : locale === "hi" ? "5 ग्राम प्रति लीटर पानी" : "৫ গ্রাম প্রতি লিটার জল",
          instructions: locale === "en" ? "Spray both sides of foliage in late afternoon." : locale === "hi" ? "शाम को पत्तियों के दोनों ओर छिड़कें।" : "বিকেলে পাতার উভয় পিঠে স্প্রে করুন।",
          waitingPeriodDays: 0,
        }
      ],
      chemical_treatments: [
        {
          title: "Metalaxyl 8% + Mancozeb 64% WP",
          dosage: locale === "en" ? "2.5g per liter water" : locale === "hi" ? "2.5 ग्राम प्रति लीटर पानी" : "২.৫ গ্রাম প্রতি লিটার জল",
          instructions: locale === "en" ? "Foliar application when fog clears." : locale === "hi" ? "कोहरा छंटने के बाद छिड़काव करें।" : "কুয়াশা কাটার পর স্প্রে করুন।",
          waitingPeriodDays: 14,
        }
      ],
      preventive_measures: [locale === "en" ? "Avoid overhead irrigation during foggy periods." : locale === "hi" ? "कोहरे में सिंचाई न करें।" : "ঘন কুয়াশার দিনে সেচ দেওয়া বন্ধ রাখুন।"],
      spray_advisory: {
        recommendation: "safe",
        reason: locale === "en" ? "Wind speed 6 km/h with low rain probability." : locale === "hi" ? "हवा 6 किमी/घंटा और बारिश की संभावना नहीं।" : "বাতাসের গতিবেগ ৬ কিমি/ঘণ্টা এবং বৃষ্টির সম্ভাবনা নেই।"
      },
      disclaimer: t("disclaimerText"),
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
      id: "sample-scan-2",
      is_demo: true,
      crop_name: locale === "en" ? "Paddy" : locale === "hi" ? "धान" : "ধান",
      crop_scientific_name: "Oryza sativa",
      disease_name: locale === "en" ? "Paddy Sheath Blight" : locale === "hi" ? "धान का शीथ ब्लाइट" : "ধানের খোল পোড়া",
      pathogen_type: "fungal",
      severity: "moderate",
      confidence: 88.0,
      symptoms: [
        locale === "en" ? "Oval or irregular greenish-grey spots on lower leaf sheaths" : locale === "hi" ? "निचले तने पर हरे-धूसर धब्बे" : "গোড়ার পাতার খোলে সর্পিল বা ডিম্বাকৃতি ধূসর-সবুজ দাগ"
      ],
      causes: ["Rhizoctonia solani"],
      organic_treatments: [
        {
          title: "Pseudomonas fluorescens",
          dosage: locale === "en" ? "2.5g per liter water" : locale === "hi" ? "2.5 ग्राम प्रति लीटर पानी" : "২.৫ গ্রাম / লিটার জল",
          instructions: locale === "en" ? "Apply near root and stem base." : locale === "hi" ? "तने के पास छिड़कें।" : "গোড়ায় স্প্রে করুন।",
          waitingPeriodDays: 0,
        }
      ],
      chemical_treatments: [
        {
          title: "Validamycin 3% L",
          dosage: locale === "en" ? "2.5ml per liter water" : locale === "hi" ? "2.5 मिली प्रति लीटर पानी" : "২.৫ মিলি / লিটার জল",
          instructions: locale === "en" ? "Direct spray towards infected sheath bases." : locale === "hi" ? "प्रभावित पौधों पर छिड़कें।" : "আক্রান্ত জমিতে স্প্রে করুন।",
          waitingPeriodDays: 15,
        }
      ],
      preventive_measures: [locale === "en" ? "Drain standing field water for 2-3 days." : locale === "hi" ? "खेत से कुछ दिन पानी निकाल दें।" : "জমির জল নামিয়ে কয়েকদিন শুকনো রাখুন।"],
      spray_advisory: {
        recommendation: "safe",
        reason: locale === "en" ? "Optimal wind velocity for foliar application." : locale === "hi" ? "छिड़काव के लिए हवा अनुकूल।" : "অনুকূল বাতাসের গতিবেগ।"
      },
      disclaimer: t("disclaimerText"),
      created_at: new Date(Date.now() - 3600000 * 28).toISOString(),
    }
  ];

  useEffect(() => {
    async function loadScans() {
      setLoading(true);
      const guestSessionId = typeof window !== "undefined" ? localStorage.getItem("fasal_doctor_guest_session") || undefined : undefined;
      const data = await fetchRecentScans(undefined, guestSessionId);
      if (data && data.length > 0) {
        setScans(data as any);
      } else {
        setScans([]);
      }
      setLoading(false);
    }
    loadScans();
  }, []);

  // Filter & Search Logic
  const filteredScans = scans.filter((scan) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      scan.crop_name.toLowerCase().includes(query) ||
      scan.disease_name.toLowerCase().includes(query) ||
      scan.symptoms?.some((s) => s.toLowerCase().includes(query));

    const matchesSeverity =
      severityFilter === "all" || scan.severity.toLowerCase() === severityFilter.toLowerCase();

    const matchesPathogen =
      pathogenFilter === "all" || scan.pathogen_type.toLowerCase() === pathogenFilter.toLowerCase();

    return matchesSearch && matchesSeverity && matchesPathogen;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredScans.length / ITEMS_PER_PAGE) || 1;
  const paginatedScans = filteredScans.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 150, behavior: "smooth" });
    }
  };

  // Delete Action
  const confirmDelete = async () => {
    if (!deleteCandidate) return;
    const deletedId = deleteCandidate.id;

    await deleteDiagnosisFromSupabase(deletedId);
    setScans((prev) => prev.filter((s) => s.id !== deletedId));
    setDeleteCandidate(null);

    toast({
      title: locale === "bn" ? "রেকর্ড মুছে ফেলা হয়েছে" : locale === "hi" ? "रिकॉर्ड हटा दिया गया" : "Record deleted",
      description: locale === "bn" ? "রোগ নির্ণয়ের প্রেসক্রিপশন সফলভাবে মুছে ফেলা হয়েছে।" : locale === "hi" ? "पर्चा सूची से हटा दिया गया है।" : "Prescription successfully removed.",
      type: "success",
    });
  };

  // Submit Feedback Action
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackRecord || isAccurate === null) return;

    setSubmittingFeedback(true);
    await submitDiagnosisFeedback(
      feedbackRecord.id,
      isAccurate,
      farmerNotes,
      treatmentApplied
    );
    setSubmittingFeedback(false);
    setFeedbackRecord(null);
    setIsAccurate(null);
    setFarmerNotes("");
    setTreatmentApplied("");

    toast({
      title: locale === "bn" ? "মতামত সংরক্ষিত হয়েছে" : locale === "hi" ? "फीडबैक सहेजा गया" : "Feedback Saved",
      description: locale === "bn" ? "আপনার মাঠের অভিজ্ঞতা এআই মডেলের নির্ভুলতা বৃদ্ধিতে সাহায্য করবে।" : locale === "hi" ? "आपके अनुभव से एआई मॉडल और बेहतर होगा।" : "Your field experience helps improve the AI agronomy model.",
      type: "success",
    });
  };

  // Transition to AI Assistant with context
  const handleAskAssistant = (record: DiagnosisRecord) => {
    if (typeof window !== "undefined") {
      const diagnosisPayload = {
        crop: {
          name: record.crop_name,
          scientificName: record.crop_scientific_name,
        },
        condition: {
          diseaseName: record.disease_name,
          pathogenType: record.pathogen_type,
          severity: record.severity,
          confidence: record.confidence,
        },
        symptoms: record.symptoms || [],
        treatments: {
          organic: record.organic_treatments || [],
          chemical: record.chemical_treatments || [],
          preventive: record.preventive_measures || [],
        },
        sprayAdvisory: record.spray_advisory,
      };
      sessionStorage.setItem("fasal_current_diagnosis", JSON.stringify(diagnosisPayload));
      router.push("/assistant");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agro-100 text-agro-800 text-xs font-bold">
          <History className="w-3.5 h-3.5" />
          <span>{t("historyBadge")}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {t("historyTitle")}
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto">
          {t("historySubtitle")}
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200/90 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t("historySearchPlaceholder")}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-agro-500"
            />
          </div>

          {/* Severity Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-auto px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-agro-500"
            >
              <option value="all">{t("historyAllSeverities")}</option>
              <option value="critical">{locale === "bn" ? "মারাত্মক" : locale === "hi" ? "अति गंभीर" : "Critical"}</option>
              <option value="high">{locale === "bn" ? "উচ্চ" : locale === "hi" ? "उच्च" : "High"}</option>
              <option value="moderate">{locale === "bn" ? "মাঝারি" : locale === "hi" ? "मध्यम" : "Moderate"}</option>
              <option value="low">{locale === "bn" ? "কম" : locale === "hi" ? "हल्का" : "Low"}</option>
            </select>

            {/* Pathogen Dropdown */}
            <select
              value={pathogenFilter}
              onChange={(e) => {
                setPathogenFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-auto px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-agro-500"
            >
              <option value="all">{t("historyAllPathogens")}</option>
              <option value="fungal">{locale === "bn" ? "ছত্রাকঘটিত" : locale === "hi" ? "कवक" : "Fungal"}</option>
              <option value="bacterial">{locale === "bn" ? "ব্যাকটেরিয়াজনিত" : locale === "hi" ? "जीवाणु" : "Bacterial"}</option>
              <option value="viral">{locale === "bn" ? "ভাইরাসঘটিত" : locale === "hi" ? "विषाणु" : "Viral"}</option>
              <option value="pest">{locale === "bn" ? "কীটপতঙ্গ/মাকড়" : locale === "hi" ? "कीट/मकड़ी" : "Pest/Mite"}</option>
              <option value="deficiency">{locale === "bn" ? "পুষ্টিহীনতা" : locale === "hi" ? "पोषक तत्व की कमी" : "Deficiency"}</option>
            </select>
          </div>
        </div>

        {/* Results Count Banner */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
          <span>
            {t("historyTotalRecords")}: <strong>{filteredScans.length}</strong> {filteredScans.length > 0 && `(${currentPage} / ${totalPages})`}
          </span>
          {(searchQuery || severityFilter !== "all" || pathogenFilter !== "all") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSeverityFilter("all");
                setPathogenFilter("all");
                setCurrentPage(1);
              }}
              className="text-agro-700 hover:underline font-semibold"
            >
              {t("historyResetFilter")}
            </button>
          )}
        </div>
      </div>

      {/* Main List Display */}
      {loading ? (
        <div className="p-12 text-center text-gray-500">{t("historyLoading")}</div>
      ) : filteredScans.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-gray-200 text-center max-w-md mx-auto space-y-4 shadow-sm">
          <div className="w-14 h-14 bg-agro-50 text-agro-700 rounded-2xl flex items-center justify-center mx-auto text-2xl">
            🌱
          </div>
          <h3 className="font-bold text-gray-900 text-base">{t("historyEmptyTitle")}</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            {t("historyEmptyDesc")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
            <Link href="/diagnose">
              <Button variant="primary" size="sm">
                <span>{t("navDiagnose")}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setScans(DEMO_REFERENCE_SCANS)}
            >
              <span>{locale === "bn" ? "নমুনা প্রেসক্রিপশন দেখুন (Demo)" : locale === "hi" ? "नमूना पर्चा देखें (Demo)" : "Load Sample Scans"}</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paginatedScans.map((scan) => {
            return (
              <div
                key={scan.id}
                className="p-5 rounded-3xl bg-white border border-gray-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-gray-900">{scan.crop_name}</h3>
                        {scan.is_demo && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold">
                            {locale === "bn" ? "ডেমো নমুনা" : locale === "hi" ? "डेमो" : "Demo"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-agro-800">{scan.disease_name}</p>
                    </div>
                    <Badge 
                      variant={scan.severity === "critical" || scan.severity === "high" ? "danger" : scan.severity === "moderate" ? "warning" : "success"} 
                      className="text-[10px] shrink-0"
                    >
                      {translateSeverity(scan.severity, locale)}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDateTime(scan.created_at, locale)}
                    </span>
                    <span>•</span>
                    <span className="font-medium">{t("confidenceLabel")}: {formatConfidence(scan.confidence)}</span>
                  </div>

                  {scan.symptoms && scan.symptoms.length > 0 && (
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                      {scan.symptoms[0]}
                    </p>
                  )}
                </div>

                {/* Card Action Controls */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setSelectedRecord(scan)}
                      className="text-xs px-3 py-1.5 h-8 bg-agro-600 hover:bg-agro-700"
                    >
                      <FileText className="w-3.5 h-3.5 mr-1" />
                      <span>{t("printPrescriptionBtn")}</span>
                    </Button>

                    <button
                      onClick={() => handleAskAssistant(scan)}
                      className="p-1.5 text-gray-600 hover:text-agro-700 hover:bg-agro-50 rounded-xl transition-colors border border-gray-200"
                      title={t("askAssistantBtn")}
                    >
                      <MessageSquareQuote className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setFeedbackRecord(scan)}
                      className="p-1.5 text-gray-600 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-colors border border-gray-200"
                      title={locale === "bn" ? "মতামত দিন" : locale === "hi" ? "फीडबैक दें" : "Provide Feedback"}
                    >
                      <ThumbsUp className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => setDeleteCandidate(scan)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    title={t("btnDelete")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded-xl h-8 px-2.5 text-xs"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            <span>{locale === "bn" ? "পূর্ববর্তী" : locale === "hi" ? "पिछला" : "Previous"}</span>
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => handlePageChange(i + 1)}
                className={`w-8 h-8 rounded-xl text-xs font-bold transition-colors ${
                  currentPage === i + 1
                    ? "bg-agro-600 text-white shadow-xs"
                    : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="rounded-xl h-8 px-2.5 text-xs"
          >
            <span>{locale === "bn" ? "পরবর্তী" : locale === "hi" ? "अगला" : "Next"}</span>
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}

      {/* Detailed Prescription Modal (Printable) */}
      {selectedRecord && (
        <Dialog open={true} onOpenChange={() => setSelectedRecord(null)}>
          <div className="space-y-4 max-h-[85vh] overflow-y-auto pr-1 print:max-h-none print:overflow-visible">
            {/* Printable Prescription Header */}
            <div className="flex items-start justify-between border-b pb-4 border-gray-200">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-agro-800 bg-agro-100 px-2 py-0.5 rounded-md">
                  {t("resultsHeader")}
                </span>
                <h2 className="text-xl font-extrabold text-gray-900 mt-1">
                  {selectedRecord.crop_name} — {selectedRecord.disease_name}
                </h2>
                <p className="text-xs text-gray-500">
                  {formatDateTime(selectedRecord.created_at, locale)} • {t("confidenceLabel")}: {formatConfidence(selectedRecord.confidence)}
                </p>
              </div>

              <div className="flex items-center gap-1.5 print:hidden">
                <Button variant="outline" size="sm" onClick={() => window.print()} className="h-8 text-xs">
                  <Printer className="w-3.5 h-3.5 mr-1" />
                  <span>{t("btnPrint")}</span>
                </Button>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Symptoms */}
            {selectedRecord.symptoms && selectedRecord.symptoms.length > 0 && (
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-gray-800">{t("symptomsTitle")}:</h4>
                <ul className="list-disc list-inside text-xs text-gray-600 space-y-0.5">
                  {selectedRecord.symptoms.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Treatments Section */}
            <div className="space-y-3">
              {/* Organic Treatment */}
              {selectedRecord.organic_treatments && selectedRecord.organic_treatments.length > 0 && (
                <div className="p-3.5 bg-green-50/70 border border-green-200 rounded-2xl space-y-1">
                  <h4 className="text-xs font-bold text-green-900">
                    🌿 {t("organicTreatmentsHeader")}:
                  </h4>
                  {selectedRecord.organic_treatments.map((tr, idx) => (
                    <div key={idx} className="text-xs text-green-800">
                      <strong>{tr.title}</strong> — {tr.dosage || ""}.
                      {tr.instructions && <p className="text-[11px] text-green-700 mt-0.5">{tr.instructions}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Chemical Treatment */}
              {selectedRecord.chemical_treatments && selectedRecord.chemical_treatments.length > 0 && (
                <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-1">
                  <h4 className="text-xs font-bold text-blue-900">
                    🧪 {t("chemicalTreatmentsHeader")}:
                  </h4>
                  {selectedRecord.chemical_treatments.map((tr, idx) => (
                    <div key={idx} className="text-xs text-blue-900">
                      <strong>{tr.title}</strong> — {tr.dosage || ""}
                      {tr.waitingPeriodDays !== undefined && (
                        <span className="block text-[11px] font-bold text-amber-800 mt-0.5">
                          ⚠️ {t("waitingPeriodDaysLabel")}: {tr.waitingPeriodDays} {locale === "bn" ? "দিন" : locale === "hi" ? "दिन" : "Days"}
                        </span>
                      )}
                      {tr.instructions && <p className="text-[11px] text-blue-700 mt-0.5">{tr.instructions}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Statutory Disclaimer */}
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-[11px] text-gray-500 leading-relaxed">
              <strong>{t("disclaimerTitle")}:</strong> {t("disclaimerText")}
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-between gap-2 print:hidden">
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedRecord(null);
                  handleAskAssistant(selectedRecord);
                }}
                className="text-xs"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                <span>{t("askAssistantBtn")}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => setSelectedRecord(null)} className="text-xs">
                {t("btnCancel")}
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteCandidate && (
        <Dialog open={true} onOpenChange={() => setDeleteCandidate(null)}>
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-extrabold text-base text-gray-900">
                {locale === "bn" ? "প্রেসক্রিপশন মুছে ফেলতে চান?" : locale === "hi" ? "क्या आप यह पर्चा हटाना चाहते हैं?" : "Delete this prescription?"}
              </h3>
              <p className="text-xs text-gray-500">
                <strong>{deleteCandidate.crop_name} — {deleteCandidate.disease_name}</strong>
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteCandidate(null)}>
                {t("btnCancel")}
              </Button>
              <Button variant="destructive" size="sm" onClick={confirmDelete}>
                {t("btnDelete")}
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Feedback Submission Modal */}
      {feedbackRecord && (
        <Dialog open={true} onOpenChange={() => setFeedbackRecord(null)}>
          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {locale === "bn" ? "চিকিৎসার ফলাফল ও সঠিকতা মতামত" : locale === "hi" ? "उपचार परिणाम एवं फीडबैक" : "Treatment Outcome & Feedback"}
              </DialogTitle>
            </DialogHeader>

            <p className="text-xs text-gray-600">
              <strong>{feedbackRecord.crop_name} — {feedbackRecord.disease_name}</strong>
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsAccurate(true)}
                className={`flex-1 py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  isAccurate === true
                    ? "bg-green-600 text-white border-green-600 shadow-sm"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-green-50"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{locale === "bn" ? "হ্যাঁ, সঠিক ছিল" : locale === "hi" ? "हाँ, सही था" : "Accurate"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAccurate(false)}
                className={`flex-1 py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  isAccurate === false
                    ? "bg-red-600 text-white border-red-600 shadow-sm"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-red-50"
                }`}
              >
                <XCircle className="w-4 h-4" />
                <span>{locale === "bn" ? "ভুল নির্ণয় ছিল" : locale === "hi" ? "गलत पहचान थी" : "Inaccurate"}</span>
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">
                {locale === "bn" ? "প্রয়োগ করা ওষুধের নাম (ঐচ্ছিক):" : locale === "hi" ? "छिड़की गई दवा का नाम (वैकल्पिक):" : "Applied Treatment Name (Optional):"}
              </label>
              <input
                type="text"
                value={treatmentApplied}
                onChange={(e) => setTreatmentApplied(e.target.value)}
                placeholder={locale === "bn" ? "যেমন: রিডোমিল গোল্ড..." : locale === "hi" ? "जैसे: रिडोमिल गोल्ड..." : "e.g. Ridomil Gold..."}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-agro-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">
                {locale === "bn" ? "আপনার পর্যবেক্ষণ বা মন্তব্য:" : locale === "hi" ? "आपकी टिप्पणी:" : "Field Notes / Observations:"}
              </label>
              <textarea
                value={farmerNotes}
                onChange={(e) => setFarmerNotes(e.target.value)}
                rows={3}
                placeholder={locale === "bn" ? "গাছের অবস্থা কেমন হয়েছিল লিখুন..." : locale === "hi" ? "फसल की स्थिति कैसी रही..." : "How did the crop respond..."}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-agro-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setFeedbackRecord(null)}>
                {t("btnCancel")}
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isAccurate === null || submittingFeedback}>
                {submittingFeedback ? (locale === "bn" ? "সংরক্ষণ হচ্ছে..." : locale === "hi" ? "सहेजा जा रहा है..." : "Submitting...") : (locale === "bn" ? "মতামত জমা দিন" : locale === "hi" ? "फीडबैक सबमिट करें" : "Submit Feedback")}
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
