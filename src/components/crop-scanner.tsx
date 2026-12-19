"use client";

import React, { useRef, useState, useEffect } from "react";
import { 
  Upload, 
  Camera, 
  RefreshCw, 
  Sparkles, 
  AlertCircle, 
  HelpCircle, 
  CheckCircle2,
  ScanLine,
  Microscope,
  FileCheck2,
  CloudSun
} from "lucide-react";
import { Button } from "./ui/button";
import { POPULAR_CROPS } from "@/lib/constants";
import { useTranslation } from "@/hooks/use-translation";

interface CropScannerProps {
  imagePreview: string | null;
  cropHint: string;
  setCropHint: (val: string) => void;
  isLoading: boolean;
  error: string | null;
  onFileSelect: (file: File) => void;
  onDiagnose: () => void;
  onReset: () => void;
}

export function CropScanner({
  imagePreview,
  cropHint,
  setCropHint,
  isLoading,
  error,
  onFileSelect,
  onDiagnose,
  onReset,
}: CropScannerProps) {
  const { t, locale } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [showTips, setShowTips] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);

  const loadingSteps = [
    { icon: ScanLine, text: t("loadingStep1") },
    { icon: Microscope, text: t("loadingStep2") },
    { icon: FileCheck2, text: t("loadingStep3") },
    { icon: CloudSun, text: t("loadingStep4") },
  ];

  // Cycle through loading steps during AI analysis
  useEffect(() => {
    if (!isLoading) {
      setLoadingStepIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingStepIndex((prev) => (prev + 1) % loadingSteps.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [isLoading, loadingSteps.length]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const currentStep = loadingSteps[loadingStepIndex];
  const StepIcon = currentStep.icon;

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-lg border border-gray-100 space-y-6">
      {/* Crop Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-bold text-gray-800">
            {t("cropSelectorLabel")}
          </label>
          <button
            type="button"
            onClick={() => setShowTips(!showTips)}
            className="text-xs text-agro-700 font-semibold hover:underline flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{t("photoTipsTitle")}</span>
          </button>
        </div>

        {/* Photography Guidance Tips */}
        {showTips && (
          <div className="mb-4 p-4 rounded-2xl bg-agro-50/70 border border-agro-200 text-xs text-agro-900 space-y-1.5 animate-in fade-in-50">
            <h5 className="font-bold flex items-center gap-1.5 text-agro-950">
              <CheckCircle2 className="w-4 h-4 text-agro-600" />
              {t("photoTipsTitle")}
            </h5>
            <ul className="space-y-1 pl-5 list-disc text-gray-700">
              <li>{t("tip1")}</li>
              <li>{t("tip2")}</li>
              <li>{t("tip3")}</li>
              <li>{t("tip4")}</li>
            </ul>
          </div>
        )}

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {POPULAR_CROPS.map((crop) => {
            const cropTitle = locale === "en" ? crop.nameEn : locale === "hi" ? crop.nameHi : crop.nameBn;
            const subTitle = locale === "en" ? crop.nameBn : crop.nameEn;

            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setCropHint(cropHint === crop.nameEn ? "" : crop.nameEn)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                  cropHint === crop.nameEn
                    ? "border-agro-600 bg-agro-50 text-agro-800 font-bold shadow-sm"
                    : "border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
                }`}
              >
                <span className="text-lg mb-1">🌱</span>
                <span className="truncate w-full text-center font-semibold">{cropTitle}</span>
                <span className="text-[10px] text-gray-400">{subTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Upload & Preview Zone */}
      {!imagePreview ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-agro-300 hover:border-agro-500 bg-agro-50/40 hover:bg-agro-50/80 rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all flex flex-col items-center justify-center group"
        >
          <div className="w-16 h-16 rounded-2xl bg-agro-100 group-hover:bg-agro-200 text-agro-700 flex items-center justify-center mb-4 transition-colors">
            <Upload className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-gray-900 mb-1">
            {t("uploadAreaTitle")}
          </h4>
          <p className="text-sm text-gray-600 max-w-sm mb-4">
            {t("uploadAreaSubtitle")}
          </p>

          <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4" />
              {t("btnUploadFile")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => cameraInputRef.current?.click()}
            >
              <Camera className="w-4 h-4" />
              {t("btnCameraCapture")}
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 shadow-inner">
            <img
              src={imagePreview}
              alt="Leaf Preview"
              className="w-full h-full object-contain"
            />
            {!isLoading && (
              <button
                onClick={onReset}
                className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-sm transition-all"
                title="Remove photo"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            {/* Scanning line animation during diagnosis */}
            {isLoading && (
              <div className="absolute inset-0 bg-agro-900/20 backdrop-blur-[1px] flex flex-col items-center justify-center">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-agro-400 to-transparent animate-pulse absolute top-1/2 -translate-y-1/2" />
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="p-6 bg-gradient-to-r from-agro-50 to-emerald-50 rounded-2xl border border-agro-200 space-y-4 animate-in fade-in-50">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-agro-600 text-white rounded-xl shadow-xs animate-bounce">
                  <StepIcon className="w-6 h-6" />
                </div>
                <div>
                  <h5 className="text-sm font-extrabold text-agro-950">
                    {currentStep.text}
                  </h5>
                </div>
              </div>

              {/* Multi-step progress bar */}
              <div className="w-full bg-agro-200/60 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-agro-600 h-2 rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${((loadingStepIndex + 1) / loadingSteps.length) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-gray-500 text-center">
                {locale === "bn"
                  ? "অনুগ্রহ করে অপেক্ষা করুন, নিখুঁত প্রেসক্রিপশন তৈরির জন্য লক্ষণ বিশ্লেষণ করা হচ্ছে..."
                  : locale === "hi"
                  ? "कृपया प्रतीक्षा करें, सटीक पर्चा तैयार करने के लिए लक्षणों का विश्लेषण जारी है..."
                  : "Please wait, foliar lesions and symptoms are being analyzed for verified prescription..."}
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                variant="outline"
                onClick={onReset}
                disabled={isLoading}
              >
                {t("btnRetakePhoto")}
              </Button>

              <Button
                variant="primary"
                size="lg"
                onClick={onDiagnose}
                disabled={isLoading}
                className="w-full sm:w-auto min-w-[200px]"
              >
                <Sparkles className="w-5 h-5" />
                <span>{t("btnDiagnose")}</span>
              </Button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
