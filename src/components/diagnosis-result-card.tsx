"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { DiagnosisResult } from "@/types/crop";
import { formatConfidence, getSeverityColor, formatDateTime, translateSeverity } from "@/utils/formatters";
import { Badge } from "./ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { 
  ShieldCheck, 
  AlertTriangle, 
  Sprout, 
  FlaskConical, 
  CloudSun, 
  Clock, 
  CheckCircle2, 
  Share2, 
  Printer,
  Calculator,
  RefreshCw,
  GitCompare,
  HelpCircle,
  ShieldAlert,
  Zap,
  Info,
  BookOpen,
  MessageSquareQuote
} from "lucide-react";
import { Button } from "./ui/button";
import { useToast } from "./ui/toast";
import { useTranslation } from "@/hooks/use-translation";

interface DiagnosisResultCardProps {
  diagnosis: DiagnosisResult;
  onScanAnother?: () => void;
}

export function DiagnosisResultCard({ diagnosis, onScanAnother }: DiagnosisResultCardProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { condition, crop, treatments, symptoms, causes, sprayAdvisory } = diagnosis;
  const severityStyle = getSeverityColor(condition.severity);
  const { toast } = useToast();

  const handleAskAssistant = () => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("fasal_current_diagnosis", JSON.stringify(diagnosis));
      } catch {}
      router.push("/assistant");
    }
  };

  // Dosage calculator state (Default: 1 Bigha = 0.33 Acre)
  const [bighaCount, setBighaCount] = useState<number>(1);

  const isLowConfidence = condition.confidence < 60 || (diagnosis.additionalInfoNeeded && !diagnosis.additionalInfoNeeded.isAdequate);

  const handleShare = () => {
    const shareText = `🌾 ${t("appName")}: ${crop.name} - ${condition.diseaseName}\n${t("severityLabel")}: ${translateSeverity(condition.severity, locale)}\n${t("confidenceLabel")}: ${formatConfidence(condition.confidence)}\n${typeof window !== "undefined" ? window.location.href : ""}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: `${t("appName")}: ${condition.diseaseName}`,
        text: shareText,
        url: window.location.href,
      }).catch(() => {});
    } else if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      toast({
        title: locale === "bn" ? "প্রেসক্রিপশন কপি করা হয়েছে!" : locale === "hi" ? "पर्चा कॉपी हो गया!" : "Prescription copied!",
        description: locale === "bn" ? "প্রেসক্রিপশনের বিবরণ ক্লিপবোর্ডে কপি হয়েছে।" : locale === "hi" ? "पर्चे का विवरण कॉपी हो गया है।" : "Prescription details copied to clipboard.",
        type: "success",
      });
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Prominent Sample / Demo Data Warning Banner */}
      {!diagnosis.isLiveVerified && (
        <div
          role="alert"
          className="p-4 sm:p-5 rounded-3xl bg-amber-100 border-2 border-amber-500 text-amber-950 shadow-sm flex items-start gap-3"
        >
          <ShieldAlert className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm sm:text-base">
              {locale === "bn"
                ? "নমুনা / ডেমো তথ্য — এটি আপনার ফসলের আসল রোগ নির্ণয় নয়"
                : locale === "hi"
                ? "नमूना / डेमो डेटा — यह आपकी फसल की वास्तविक जांच नहीं है"
                : "SAMPLE / DEMO DATA — Not a live diagnosis of your crop"}
            </h4>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              {diagnosis.disclaimer ||
                (locale === "bn"
                  ? "লাইভ এআই সংযোগ না থাকায় একটি যাচাইকৃত নমুনা রিপোর্ট দেখানো হচ্ছে। দয়া করে এর ওপর ভিত্তি করে কীটনাশক প্রয়োগ করবেন না; নিকটস্থ কৃষি আধিকারিক (ADA/KVK)-এর সাথে পরামর্শ করুন।"
                  : locale === "hi"
                  ? "लाइव एआई उपलब्ध न होने के कारण यह सत्यापित नमूना रिपोर्ट है। इसके आधार पर कीटनाशक का उपयोग न करें; निकटतम कृषि अधिकारी (ADA/KVK) से संपर्क करें।"
                  : "Live AI is unavailable, so a verified reference sample is shown. Do NOT apply pesticides based on this sample; consult your local Block Agricultural Officer (ADA/KVK).")}
            </p>
          </div>
        </div>
      )}

      {/* Low-Quality Image / Low-Confidence Warning Alert */}
      {isLowConfidence && (
        <div className="p-5 rounded-3xl bg-amber-50 border-2 border-amber-300 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm sm:text-base text-amber-950 flex items-center gap-2">
                <span>{t("lowConfidenceWarningTitle")}</span>
                <Badge variant="outline" className="border-amber-400 text-amber-800 bg-amber-100/60 text-[10px]">
                  {t("confidenceLabel")}: {formatConfidence(condition.confidence)}
                </Badge>
              </h4>
              <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                {diagnosis.additionalInfoNeeded?.message || t("lowConfidenceWarningDesc")}
              </p>
            </div>
          </div>

          {diagnosis.additionalInfoNeeded?.requestedPhotos && diagnosis.additionalInfoNeeded.requestedPhotos.length > 0 && (
            <div className="bg-white/80 p-3.5 rounded-2xl border border-amber-200 text-xs space-y-1.5">
              <p className="font-bold text-amber-950 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-700" />
                <span>{t("reqPhotosTitle")}</span>
              </p>
              <ul className="list-disc pl-5 space-y-1 text-amber-900">
                {diagnosis.additionalInfoNeeded.requestedPhotos.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-amber-700 font-medium">
              * {t("tip1")}
            </span>
            {onScanAnother && (
              <Button
                variant="outline"
                size="sm"
                onClick={onScanAnother}
                className="bg-white border-amber-400 text-amber-900 hover:bg-amber-100 font-bold"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                {t("retakePhotoBtn")}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Clinic Prescription Header Card */}
      <Card className="border-2 border-agro-200 overflow-hidden shadow-md">
        <div className="bg-gradient-to-r from-agro-800 via-agro-900 to-earth-900 text-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌱</span>
              <span className="text-lg font-bold tracking-tight text-agro-100">{crop.name}</span>
              {crop.scientificName && (
                <span className="text-xs italic text-agro-200">({crop.scientificName})</span>
              )}
              {crop.variety && (
                <span className="text-xs bg-agro-700/60 text-agro-200 px-2 py-0.5 rounded-full">
                  {t("mandiVariety")}: {crop.variety}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className={`${severityStyle.badge} text-xs uppercase px-3 py-1 font-bold`}>
                {t("severityLabel")}: {translateSeverity(condition.severity, locale)}
              </Badge>
              <Badge className="bg-white/20 text-white border-0 text-xs px-3 py-1">
                {t("confidenceLabel")}: {formatConfidence(condition.confidence)}
              </Badge>
              {diagnosis.groundedInOfficialSources && (
                <Badge className="bg-emerald-600/90 text-white border-0 text-xs px-2.5 py-1 flex items-center gap-1 font-bold">
                  <span>{t("verifiedSourceBadge")}</span>
                </Badge>
              )}
              <Badge className={`text-xs px-2.5 py-1 ${diagnosis.isLiveVerified ? "bg-emerald-700 text-white" : "bg-amber-500 text-gray-950 font-bold"}`}>
                {diagnosis.isLiveVerified
                  ? "Gemini AI Live"
                  : locale === "bn"
                  ? "নমুনা / ডেমো ডেটা"
                  : locale === "hi"
                  ? "नमूना / डेमो डेटा"
                  : "SAMPLE / DEMO DATA"}
              </Badge>
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1">
            {condition.diseaseName}
          </h2>
          {condition.scientificName && (
            <p className="text-xs sm:text-sm text-agro-200 italic mb-2">
              {t("diseaseScientificNameLabel")}: {condition.scientificName}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-agro-200">
            <span>{t("pathogenTypeLabel")}: <strong className="text-white capitalize">{condition.pathogenType}</strong></span>
            <span>•</span>
            <span>{t("scanTimeLabel")}: {formatDateTime(diagnosis.scannedAt, locale)}</span>
          </div>

          {/* Scientific Explanation */}
          {diagnosis.explanation && (
            <div className="mt-4 p-3.5 bg-white/10 rounded-2xl border border-white/15 text-xs text-agro-100 leading-relaxed">
              <span className="font-bold text-white">{t("analysisLabel")}: </span>
              {diagnosis.explanation}
            </div>
          )}
        </div>

        {/* Symptoms, Immediate Actions, and Etiology */}
        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* Immediate Field Actions */}
          {diagnosis.immediateActions && diagnosis.immediateActions.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
              <h4 className="font-bold text-rose-950 text-sm flex items-center gap-2">
                <Zap className="w-4 h-4 text-rose-600" />
                {t("immediateActionsHeader")}
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-rose-900">
                {diagnosis.immediateActions.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-600 font-bold shrink-0">!</span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
              <h4 className="font-bold text-gray-900 text-sm mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                {t("symptomsTitle")}
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-gray-700">
                {symptoms.map((symptom, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-agro-600 font-bold">•</span>
                    <span>{symptom}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
              <h4 className="font-bold text-gray-900 text-sm mb-2 flex items-center gap-2">
                <Sprout className="w-4 h-4 text-agro-600" />
                {t("causesTitle")}
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-gray-700">
                {causes.map((cause, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-agro-600 font-bold">•</span>
                    <span>{cause}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Differential / Alternative Diagnoses */}
          {diagnosis.differentialDiagnoses && diagnosis.differentialDiagnoses.length > 0 && (
            <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-3">
              <h4 className="font-bold text-indigo-950 text-sm flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-indigo-700" />
                {t("differentialDiagnosesTitle")}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {diagnosis.differentialDiagnoses.map((diff, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl border border-indigo-100 shadow-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-gray-900">{diff.diseaseName}</span>
                      <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 font-bold">
                        {diff.probability}% {locale === "bn" ? "সম্ভাবনা" : locale === "hi" ? "संभावना" : "probability"}
                      </Badge>
                    </div>
                    {diff.scientificName && (
                      <p className="text-[10px] italic text-gray-500">{diff.scientificName}</p>
                    )}
                    <p className="text-xs text-gray-600 pt-0.5">
                      <strong className="text-indigo-900">
                        {locale === "bn" ? "পার্থক্য:" : locale === "hi" ? "अंतर:" : "Distinction:"}
                      </strong>{" "}
                      {diff.distinctionFactor}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Bigha/Acre Dosage Calculator */}
          <div className="p-4 rounded-2xl bg-agro-50/70 border border-agro-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-agro-600 text-white rounded-xl">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-agro-950">{t("bighaCalculatorTitle")}</h5>
                <p className="text-[11px] text-agro-800">{t("bighaSelectorLabel")}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-gray-700">{t("bighaSelectorLabel")}:</label>
              <select
                value={bighaCount}
                onChange={(e) => setBighaCount(Number(e.target.value))}
                className="py-1.5 px-3 bg-white border border-agro-300 rounded-xl text-xs font-bold text-agro-900 focus:outline-none focus:ring-2 focus:ring-agro-500 cursor-pointer"
              >
                <option value={0.5}>{locale === "bn" ? "০.৫ বিঘা (0.16 Acre)" : locale === "hi" ? "0.5 बीघा (0.16 Acre)" : "0.5 Bigha (0.16 Acre)"}</option>
                <option value={1}>{locale === "bn" ? "১ বিঘা (0.33 Acre)" : locale === "hi" ? "1 बीघा (0.33 Acre)" : "1 Bigha (0.33 Acre)"}</option>
                <option value={2}>{locale === "bn" ? "২ বিঘা (0.66 Acre)" : locale === "hi" ? "2 बीघा (0.66 Acre)" : "2 Bigha (0.66 Acre)"}</option>
                <option value={3}>{locale === "bn" ? "৩ বিঘা (1.00 Acre)" : locale === "hi" ? "3 बीघा (1.00 Acre)" : "3 Bigha (1.00 Acre)"}</option>
                <option value={5}>{locale === "bn" ? "৫ বিঘা (1.65 Acre)" : locale === "hi" ? "5 बीघा (1.65 Acre)" : "5 Bigha (1.65 Acre)"}</option>
              </select>
            </div>
          </div>

          {/* Dual Treatment Guide */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-agro-600" />
              {t("resultsHeader")}
            </h3>

            {/* Organic Treatments */}
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-900 flex items-center gap-2 text-base">
                  🌿 {t("organicTreatmentsHeader")}
                </span>
                <Badge variant="success">Eco-Friendly & Safe</Badge>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {treatments.organic.map((treat, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <h5 className="font-bold text-gray-900 text-sm">{treat.title}</h5>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {t("dosageLabel")}: {treat.dosage}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{treat.instructions}</p>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-emerald-800 font-medium">
                      <span>✓ {treat.safety || (locale === "bn" ? "সম্পূর্ণ পরিবেশবান্ধব" : locale === "hi" ? "पर्यावरण अनुकूल" : "Eco-friendly")}</span>
                      <span>• {t("waterEstimateLabel")}: {bighaCount * 65} {locale === "bn" ? "লিটার" : locale === "hi" ? "लीटर" : "Liters"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chemical Treatments */}
            <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/50 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900 flex items-center gap-2 text-base">
                  <FlaskConical className="w-5 h-5 text-amber-700" />
                  {t("chemicalTreatmentsHeader")}
                </span>
                <Badge variant="warning">Use With Caution</Badge>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {treatments.chemical.map((treat, idx) => {
                  const isUnavailable = treat.title.includes("অননুমোদিত") || treat.title.includes("No Verified");
                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border shadow-xs ${
                        isUnavailable
                          ? "bg-rose-50/70 border-rose-300"
                          : "bg-white border-amber-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <h5 className={`font-bold text-sm ${isUnavailable ? "text-rose-950" : "text-gray-900"}`}>
                          {treat.title}
                        </h5>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded ${
                            isUnavailable
                              ? "bg-rose-100 text-rose-800 font-bold"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {t("dosageLabel")}: {treat.dosage}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{treat.instructions}</p>
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-600">
                        {treat.waitingPeriodDays !== undefined && treat.waitingPeriodDays > 0 && (
                          <span className="flex items-center gap-1 font-bold text-amber-900 bg-amber-100/60 px-2 py-0.5 rounded">
                            <Clock className="w-3.5 h-3.5" />
                            {t("waitingPeriodDaysLabel")}: {treat.waitingPeriodDays} {locale === "bn" ? "দিন" : locale === "hi" ? "दिन" : "Days"}
                          </span>
                        )}
                        {treat.safety && <span>⚠️ {treat.safety}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Preventive Measures */}
          {treatments.preventive.length > 0 && (
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
              <h4 className="font-bold text-blue-900 text-sm mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                {t("preventiveHeader")}
              </h4>
              <ul className="space-y-1 text-xs text-blue-800">
                {treatments.preventive.map((prev, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span>•</span>
                    <span>{prev}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Safety Information */}
          {diagnosis.safetyInformation && diagnosis.safetyInformation.length > 0 && (
            <div className="p-4 rounded-xl bg-orange-50/80 border border-orange-200 space-y-2">
              <h4 className="font-bold text-orange-950 text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-orange-700" />
                {t("safetyHeader")}
              </h4>
              <ul className="space-y-1 text-xs text-orange-900">
                {diagnosis.safetyInformation.map((safeNote, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-orange-600 font-bold shrink-0">⚠️</span>
                    <span>{safeNote}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Interactive Field Follow-Up Questions */}
          {diagnosis.additionalInfoNeeded?.followUpQuestions && diagnosis.additionalInfoNeeded.followUpQuestions.length > 0 && (
            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2">
              <h4 className="font-bold text-sky-950 text-sm flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-sky-700" />
                {t("fieldChecklistHeader")}
              </h4>
              <div className="space-y-1.5 text-xs text-sky-900">
                {diagnosis.additionalInfoNeeded.followUpQuestions.map((q, idx) => (
                  <div key={idx} className="bg-white/80 p-2.5 rounded-xl border border-sky-100 flex items-start gap-2">
                    <span className="font-bold text-sky-700 shrink-0">{t("questionLabel")} {idx + 1}:</span>
                    <span>{q}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Official Source Grounding Citation Card */}
          {diagnosis.sourceCitation && (
            <div className="p-4 rounded-2xl bg-agro-50/90 border border-agro-200 text-xs text-agro-900 flex items-start gap-3">
              <div className="p-2.5 bg-agro-700 text-white rounded-xl shrink-0 mt-0.5">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <h5 className="font-extrabold text-agro-950 text-xs sm:text-sm">
                  {t("verifiedCitationHeader")}
                </h5>
                <p className="text-agro-800 leading-relaxed">
                  {t("verifiedCitationDesc")} ({diagnosis.sourceCitation})
                </p>
              </div>
            </div>
          )}

          {/* Spray Advisory Warning */}
          {sprayAdvisory && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 flex items-start gap-3">
              <CloudSun className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  {t("sprayAdvisoryTitle")}
                </h5>
                <p className="text-sm text-emerald-800 mt-0.5">{sprayAdvisory.reason}</p>
              </div>
            </div>
          )}

          {/* Medical / Non-Authoritative Disclaimer */}
          <div className="p-4 rounded-xl bg-gray-100 border border-gray-200 text-xs text-gray-600 leading-relaxed space-y-1.5">
            <p className="font-bold text-gray-800 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-gray-600" />
              <span>{t("disclaimerTitle")}:</span>
            </p>
            <p>{diagnosis.disclaimer || t("disclaimerText")}</p>
            <p className="text-[11px] text-gray-600">
              {locale === "bn"
                ? "এআই আউটপুট কেবল সহায়ক তথ্য; এটি ব্লক কৃষি আধিকারিক (ADA), KVK বা BCKV বিশেষজ্ঞের বিকল্প নয়। আত্মবিশ্বাসের হার মানে নিশ্চিততা নয়। সর্বদা কীটনাশকের লেবেল ও স্থানীয় নিয়ম অনুসরণ করুন।"
                : locale === "hi"
                ? "एआई आउटपुट केवल सहायक सलाह है, स्थानीय कृषि अधिकारी (ADA), KVK या BCKV विशेषज्ञ का विकल्प नहीं। विश्वास स्कोर निश्चितता नहीं है। हमेशा कीटनाशक लेबल और स्थानीय नियमों का पालन करें।"
                : "AI output is advisory only and not a substitute for your local agriculture officer (ADA), KVK, or BCKV expert. Confidence score is not certainty. Always follow the pesticide label and local regulations."}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="pt-4 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button 
                variant="primary" 
                size="sm" 
                onClick={handleAskAssistant}
                className="bg-agro-600 hover:bg-agro-700 text-white font-bold"
              >
                <MessageSquareQuote className="w-4 h-4 mr-1.5" />
                {t("askAssistantBtn")}
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-1.5" />
                {t("printPrescriptionBtn")}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-1.5" />
                {t("shareWhatsappBtn")}
              </Button>
            </div>

            {onScanAnother && (
              <Button variant="outline" size="sm" onClick={onScanAnother}>
                {t("scanAnotherBtn")}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
