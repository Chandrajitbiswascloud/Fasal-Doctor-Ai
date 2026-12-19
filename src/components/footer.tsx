"use client";

import Link from "next/link";
import { Phone, ShieldCheck } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="w-full border-t border-gray-200 bg-earth-50/80 text-gray-700 py-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🌾</span>
              <span className="font-bold text-lg text-gray-900">{t("appName")}</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              {t("footerDesc")}
            </p>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 text-xs mb-3 uppercase tracking-wider">
              {t("footerHelplineTitle")}
            </h4>
            <div className="p-3.5 bg-white rounded-xl border border-agro-200 shadow-sm flex items-start gap-3">
              <div className="p-2 bg-agro-100 text-agro-700 rounded-lg">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-gray-500 font-medium">{t("footerCallCenter")}</p>
                <p className="text-base font-black text-agro-800 tracking-wide">1800-180-1551</p>
                <p className="text-[10px] text-gray-500">{t("footerHelplineDesc")}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 text-xs mb-3 uppercase tracking-wider">
              {t("footerSafetyTitle")}
            </h4>
            <div className="flex items-start gap-2.5 text-[11px] text-gray-600 leading-relaxed bg-white/70 p-3 rounded-xl border border-gray-200">
              <ShieldCheck className="w-4 h-4 text-agro-600 shrink-0 mt-0.5" />
              <span>
                {t("footerSafetyDesc")}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <p>{t("footerCopyright")}</p>
            <p className="text-[11px] text-gray-500">
              Data sources attributed: BCKV, ICAR, CIBRC, Agmarknet / Data.gov.in (OGD India), Open-Meteo.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/diagnose" className="hover:underline">{t("navDiagnose")}</Link>
            <Link href="/mandi" className="hover:underline">{t("navMandi")}</Link>
            <Link href="/crops" className="hover:underline">{t("navCrops")}</Link>
            <Link href="/weather" className="hover:underline">{t("navWeather")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
