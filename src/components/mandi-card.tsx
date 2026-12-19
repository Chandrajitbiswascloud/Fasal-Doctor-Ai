"use client";

import { MandiPriceRecord } from "@/types/mandi";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { MapPin, Calendar, Database } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

interface MandiCardProps {
  record: MandiPriceRecord;
  locale?: string;
}

export function MandiCard({ record, locale: propLocale }: MandiCardProps) {
  const { t, locale: contextLocale } = useTranslation();
  const locale = propLocale || contextLocale;

  const getFreshnessBadge = () => {
    switch (record.freshnessStatus) {
      case "today":
        return {
          label: t("freshnessToday"),
          className: "bg-emerald-600 text-white font-bold",
        };
      case "yesterday":
        return {
          label: t("freshnessYesterday"),
          className: "bg-teal-600 text-white",
        };
      case "recent":
        return {
          label: t("freshnessRecent"),
          className: "bg-sky-600 text-white",
        };
      case "benchmark_archive":
        return {
          label: t("freshnessBenchmark"),
          className: "bg-amber-600 text-white",
        };
      case "stale":
      default:
        return {
          label: t("freshnessStale"),
          className: "bg-gray-500 text-white",
        };
    }
  };

  const freshnessBadge = getFreshnessBadge();
  const unitQuintal = locale === "bn" ? "/ কুইন্টাল" : locale === "hi" ? "/ क्विंटल" : "/ Quintal";
  const unitKg = locale === "bn" ? "/ কেজি" : locale === "hi" ? "/ किग्रा" : "/ kg";

  return (
    <Card className="hover:shadow-md transition-all border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-earth-50 to-white p-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-agro-800 uppercase tracking-wider">
            {record.commodity}
          </span>
          <h4 className="text-base font-extrabold text-gray-900 mt-0.5">
            {record.market}
          </h4>
        </div>
        <div className="text-right space-y-1">
          <Badge className={`text-[10px] ${freshnessBadge.className}`}>
            {freshnessBadge.label}
          </Badge>
          <p className="text-[10px] text-gray-400 flex items-center justify-end gap-1">
            <Calendar className="w-3 h-3" />
            <span>{t("mandiArrivalDate")}: {record.arrivalDate}</span>
          </p>
        </div>
      </div>

      <CardContent className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-gray-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-agro-600 shrink-0" />
            <span>
              {record.district}, {record.state}
            </span>
            <span className="text-gray-300">•</span>
            <span className="text-gray-500">{t("mandiVariety")}: {record.variety}</span>
          </div>

          {record.fromCache && (
            <span className="text-[10px] text-agro-700 bg-agro-50 border border-agro-200 px-1.5 py-0.5 rounded flex items-center gap-1 font-medium">
              <Database className="w-2.5 h-2.5" />
              {t("mandiCacheTag")}
            </span>
          )}
        </div>

        {/* Modal Price Highlight */}
        <div className="p-3 bg-agro-50/70 rounded-xl border border-agro-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-agro-900">
              {t("modalPriceLabel")}
            </span>
            <div className="text-xl font-black text-agro-950">
              ₹{record.modalPrice.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-medium text-agro-700">{unitQuintal}</span>
            </div>
          </div>
          <div className="text-right pl-3 border-l border-agro-200">
            <span className="text-[10px] text-agro-700 font-medium">
              {t("retailPriceApprox")}
            </span>
            <div className="text-sm font-bold text-agro-900">
              ₹{record.pricePerKg.toFixed(1)} {unitKg}
            </div>
          </div>
        </div>

        {/* Min - Max Range */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded-lg bg-gray-50 text-gray-700 border border-gray-100">
            <span className="text-[10px] text-gray-400 block">{t("minPriceLabel")}</span>
            <span className="font-bold">₹{record.minPrice.toLocaleString("en-IN")}</span>
          </div>
          <div className="p-2 rounded-lg bg-gray-50 text-gray-700 border border-gray-100">
            <span className="text-[10px] text-gray-400 block">{t("maxPriceLabel")}</span>
            <span className="font-bold">₹{record.maxPrice.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-1 text-[10px] text-gray-400">
          <span>{locale === "bn" ? "গ্রেড" : locale === "hi" ? "ग्रेड" : "Grade"}: {record.grade}</span>
          <span className="truncate max-w-[200px]" title={record.source}>
            {t("mandiSource")}: {record.source}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
