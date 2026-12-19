"use client";

import { SprayAdvisory, WeatherForecast } from "@/types/weather";
import { CloudRain, Wind, Droplets, Thermometer, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

interface WeatherCardProps {
  forecast: WeatherForecast;
  advisory: SprayAdvisory;
}

export function WeatherCard({ forecast, advisory }: WeatherCardProps) {
  const { t, locale } = useTranslation();

  const statusConfig = {
    ideal: {
      color: "bg-emerald-500",
      bgLight: "bg-emerald-50 border-emerald-300",
      textColor: "text-emerald-900",
      icon: CheckCircle,
      badgeText: t("weatherIdeal"),
    },
    caution: {
      color: "bg-amber-500",
      bgLight: "bg-amber-50 border-amber-300",
      textColor: "text-amber-900",
      icon: AlertTriangle,
      badgeText: t("weatherCaution"),
    },
    unsafe: {
      color: "bg-red-500",
      bgLight: "bg-red-50 border-red-300",
      textColor: "text-red-900",
      icon: XCircle,
      badgeText: t("weatherUnsafe"),
    },
  }[advisory.status];

  const StatusIcon = statusConfig.icon;

  return (
    <div className="w-full bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-gray-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{t("weatherBadge")}</span>
          <h3 className="text-xl font-extrabold text-gray-900">{forecast.location}</h3>
        </div>

        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusConfig.bgLight}`}>
          <StatusIcon className={`w-4 h-4 ${statusConfig.textColor}`} />
          <span className={`text-xs font-bold ${statusConfig.textColor}`}>
            {statusConfig.badgeText}
          </span>
        </div>
      </div>

      {/* Weather Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
            <Thermometer className="w-4 h-4 text-red-500" />
            <span>{t("weatherTemp")}</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{forecast.temperature.toFixed(1)}°C</div>
          <span className="text-[11px] text-gray-500">{t("weatherOptimalTemp")}</span>
        </div>

        <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
            <Wind className="w-4 h-4 text-blue-500" />
            <span>{t("weatherWind")}</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{forecast.windSpeed.toFixed(1)} km/h</div>
          <span className="text-[11px] text-gray-500">{t("weatherWindDriftRisk")}</span>
        </div>

        <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
            <Droplets className="w-4 h-4 text-cyan-500" />
            <span>{t("weatherHumidity")}</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{forecast.humidity}%</div>
          <span className="text-[11px] text-gray-500">{t("weatherFoliarCond")}</span>
        </div>

        <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
            <CloudRain className="w-4 h-4 text-indigo-500" />
            <span>{locale === "bn" ? "বৃষ্টির সম্ভাবনা" : locale === "hi" ? "बारिश संभावना" : "Rain Probability"}</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{forecast.rainProbability}%</div>
          <span className="text-[11px] text-gray-500">
            {forecast.rainProbability > 30 
              ? (locale === "bn" ? "বৃষ্টির ঝুঁকি বেশি" : locale === "hi" ? "बारिश का खतरा" : "Rain washout risk")
              : (locale === "bn" ? "বৃষ্টির ঝুঁকি নেই" : locale === "hi" ? "बारिश का जोखिम नहीं" : "No washout risk")}
          </span>
        </div>
      </div>

      {/* Advisory Message */}
      <div className={`p-4 rounded-2xl border ${statusConfig.bgLight} space-y-1.5`}>
        <h4 className={`text-sm font-bold ${statusConfig.textColor}`}>
          {advisory.headline}
        </h4>
        {advisory.reasons && advisory.reasons.length > 0 && (
          <ul className="text-xs text-gray-700 leading-relaxed space-y-1">
            {advisory.reasons.map((r, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span>•</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        )}
        {advisory.bestSprayWindow && (
          <p className="text-[11px] font-semibold text-agro-800 pt-1">
            {locale === "bn" ? "আদর্শ স্প্রে সময়:" : locale === "hi" ? "अनुकूल छिड़काव समय:" : "Optimal Spray Window:"} {advisory.bestSprayWindow}
          </p>
        )}
      </div>
    </div>
  );
}
