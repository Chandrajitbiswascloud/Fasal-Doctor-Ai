"use client";

import { useCropScanner } from "@/hooks/use-crop-scanner";
import { CropScanner } from "@/components/crop-scanner";
import { DiagnosisResultCard } from "@/components/diagnosis-result-card";
import { Stethoscope } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

export default function DiagnosePage() {
  const { t } = useTranslation();
  const {
    imagePreview,
    cropHint,
    setCropHint,
    isLoading,
    error,
    diagnosis,
    handleFileSelect,
    runDiagnosis,
    reset,
  } = useCropScanner();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agro-100 text-agro-800 text-xs font-bold">
          <Stethoscope className="w-3.5 h-3.5" />
          <span>{t("heroBadge")}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          {t("scannerTitle")}
        </h1>
        <p className="text-sm text-gray-600">
          {t("scannerSubtitle")}
        </p>
      </div>

      {/* Main Scanner or Results View */}
      {!diagnosis ? (
        <CropScanner
          imagePreview={imagePreview}
          cropHint={cropHint}
          setCropHint={setCropHint}
          isLoading={isLoading}
          error={error}
          onFileSelect={handleFileSelect}
          onDiagnose={runDiagnosis}
          onReset={reset}
        />
      ) : (
        <div className="space-y-6">
          <DiagnosisResultCard diagnosis={diagnosis} onScanAnother={reset} />
        </div>
      )}
    </div>
  );
}
