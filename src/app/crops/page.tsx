"use client";

import { POPULAR_CROPS } from "@/lib/constants";
import Link from "next/link";
import { Sprout, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";

export default function CropsPage() {
  const { t, locale } = useTranslation();

  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agro-100 text-agro-800 text-xs font-bold">
          <Sprout className="w-3.5 h-3.5" />
          <span>{t("cropEncyclopediaBadge")}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          {t("cropEncyclopediaTitle")}
        </h1>
        <p className="text-sm text-gray-600">
          {t("cropEncyclopediaDesc")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {POPULAR_CROPS.map((crop) => {
          const primaryName = locale === "en" ? crop.nameEn : locale === "hi" ? crop.nameHi : crop.nameBn;
          const secondaryName = locale === "en" ? crop.nameBn : crop.nameEn;
          const seasonSuffix = locale === "bn" ? "মৌসুম" : locale === "hi" ? "मौसम" : "Season";

          return (
            <div
              key={crop.id}
              className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-agro-50 text-agro-700 flex items-center justify-center text-2xl">
                    🌾
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-agro-100 text-agro-800">
                    {crop.season} {seasonSuffix}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-900">{primaryName}</h3>
                <p className="text-sm text-gray-500 font-medium mb-1">{secondaryName}</p>
                <p className="text-xs italic text-gray-400 mb-4">{crop.scientificName}</p>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/70 text-xs text-gray-600 space-y-1 mb-4">
                  <div className="font-semibold text-gray-800 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    {t("cropCommonStresses")}:
                  </div>
                  <p>
                    {locale === "bn"
                      ? "নাবি ধসা, পাতা পোড়া, ডগা ও ফল ছিদ্রকারী পোকা এবং পুষ্টিহীনতা"
                      : locale === "hi"
                      ? "झुलसा, शीथ ब्लाइट, तना छेदक और पोषक तत्वों की कमी"
                      : "Rusts, Blights, Leaf Curl, and Nutrient Deficiencies"}
                  </p>
                </div>
              </div>

              <Link href={`/diagnose?crop=${encodeURIComponent(crop.nameEn)}`}>
                <Button variant="outline" size="sm" className="w-full">
                  <span>{t("btnDiagnoseCrop")} {primaryName}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
