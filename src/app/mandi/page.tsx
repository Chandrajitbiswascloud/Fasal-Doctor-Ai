"use client";

import { useEffect, useState } from "react";
import { MandiSummaryResponse } from "@/types/mandi";
import { MandiCard } from "@/components/mandi-card";
import { 
  Store, 
  Search, 
  Filter, 
  RefreshCw, 
  AlertCircle, 
  TrendingUp, 
  TrendingDown, 
  SlidersHorizontal,
  Scale
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";

const INDIAN_STATES = [
  "West Bengal",
  "Bihar",
  "Odisha",
  "Assam",
  "Punjab",
  "Uttar Pradesh",
];

const WEST_BENGAL_DISTRICTS = [
  "All Districts",
  "Hooghly",
  "Burdwan",
  "Paschim Bardhaman",
  "Nadia",
  "Purba Medinipur",
  "Paschim Medinipur",
  "Darjeeling",
  "Jalpaiguri",
  "Alipurduar",
  "Cooch Behar",
  "Malda",
  "Murshidabad",
  "Uttar Dinajpur",
  "Dakshin Dinajpur",
  "Bankura",
  "Purulia",
  "Birbhum",
  "Howrah",
  "North 24 Parganas",
  "South 24 Parganas",
  "Jhargram",
  "Kalimpong",
];

export default function MandiPage() {
  const { t, locale } = useTranslation();
  const [data, setData] = useState<MandiSummaryResponse | null>(null);
  const [selectedState, setSelectedState] = useState<string>("West Bengal");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All Districts");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [marketSearch, setMarketSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<"default" | "price-desc" | "price-asc" | "freshness">("default");
  const [loading, setLoading] = useState<boolean>(true);

  const loadPrices = async (stateVal = selectedState, districtVal = selectedDistrict, commodityVal = searchTerm, marketVal = marketSearch) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ state: stateVal });
      if (districtVal && !districtVal.startsWith("All")) {
        const cleanDistrict = districtVal.split(" ")[0];
        params.set("district", cleanDistrict);
      }
      if (commodityVal && commodityVal.trim()) {
        params.set("commodity", commodityVal.trim());
      }
      if (marketVal && marketVal.trim()) {
        params.set("market", marketVal.trim());
      }

      const res = await fetch(`/api/mandi?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load mandi data");
      const json: MandiSummaryResponse = await res.json();
      setData(json);
    } catch (err) {
      console.error("[Fasal Doctor] Mandi load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrices();
  }, []);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadPrices(selectedState, selectedDistrict, searchTerm, marketSearch);
  };

  // Sort records
  const sortedRecords = [...(data?.records || [])].sort((a, b) => {
    if (sortBy === "price-desc") return b.modalPrice - a.modalPrice;
    if (sortBy === "price-asc") return a.modalPrice - b.modalPrice;
    if (sortBy === "freshness") {
      const order = { today: 0, yesterday: 1, recent: 2, benchmark_archive: 3, stale: 4 };
      return (order[a.freshnessStatus] ?? 5) - (order[b.freshnessStatus] ?? 5);
    }
    return 0;
  });

  const unitQuintal = locale === "bn" ? "/ কুইন্টাল" : locale === "hi" ? "/ क्विंटल" : "/ Quintal";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-earth-100 text-earth-900 text-xs font-bold">
          <Store className="w-3.5 h-3.5 text-agro-700" />
          <span>{t("mandiBadge")}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          {t("mandiTitle")}
        </h1>
        <p className="text-xs sm:text-sm text-gray-600">
          {t("mandiSubtitle")}
        </p>
      </div>

      {/* Provider & Freshness Notice Banner */}
      {data && (
        <div className="max-w-5xl mx-auto p-4 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-2 text-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${data.isLiveFeed ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
              <span className="font-extrabold text-gray-900">
                {t("mandiSource")}: {data.provider}
              </span>
              {!data.isLiveFeed && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-bold text-[10px] uppercase">
                  {locale === "bn" ? "বেঞ্চমার্ক ডেটা (লাইভ নয়)" : locale === "hi" ? "बेंचमार्क डेटा (लाइव नहीं)" : "BENCHMARK DATA (NOT LIVE)"}
                </span>
              )}
              <span className="text-gray-400">|</span>
              <span className="text-gray-600">
                {t("mandiTotalRecords")}: <strong>{data.total}</strong>
              </span>
              {data.lastUpdated && (
                <>
                  <span className="text-gray-400">|</span>
                  <span className="text-gray-500">
                    {locale === "bn" ? "আপডেট:" : locale === "hi" ? "अपडेट:" : "Updated:"}{" "}
                    {new Date(data.lastUpdated).toLocaleString()}
                  </span>
                </>
              )}
            </div>

            {data.freshnessSummary && (
              <div className="flex items-center gap-2 text-[11px]">
                {data.freshnessSummary.todayCount > 0 && (
                  <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-md border border-emerald-200">
                    {t("freshnessToday")}: {data.freshnessSummary.todayCount}
                  </span>
                )}
                {data.freshnessSummary.recentCount > 0 && (
                  <span className="bg-sky-50 text-sky-800 font-medium px-2 py-0.5 rounded-md border border-sky-200">
                    {t("freshnessRecent")}: {data.freshnessSummary.recentCount}
                  </span>
                )}
                {data.freshnessSummary.staleCount > 0 && (
                  <span className="bg-amber-50 text-amber-800 font-medium px-2 py-0.5 rounded-md border border-amber-200">
                    {t("freshnessBenchmark")}: {data.freshnessSummary.staleCount}
                  </span>
                )}
              </div>
            )}
          </div>

          <p className="text-gray-600 border-t border-gray-100 pt-1.5 leading-relaxed">
            {data.notice}
          </p>
        </div>
      )}

      {/* Price Comparison Summary Card */}
      {data?.comparison && (
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-agro-900 to-earth-900 text-white rounded-3xl p-5 sm:p-6 shadow-md">
          <div className="flex items-center gap-2 mb-3">
            <Scale className="w-5 h-5 text-agro-300" />
            <h3 className="font-extrabold text-base tracking-tight text-white">
              {t("priceComparisonTitle")} ({data.comparison.commodity})
            </h3>
            <span className="text-xs text-agro-200 bg-white/10 px-2.5 py-0.5 rounded-full">
              {data.comparison.marketsCount} {locale === "bn" ? "টি বাজার" : locale === "hi" ? "मंडियां" : "markets"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                <TrendingUp className="w-4 h-4" />
                <span>{t("highestMarketLabel")}</span>
              </div>
              <div className="text-xl font-black text-white">
                ₹{data.comparison.highestMarket.modalPrice.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-agro-200">{unitQuintal}</span>
              </div>
              <p className="text-agro-200 truncate">
                {data.comparison.highestMarket.market} ({data.comparison.highestMarket.district})
              </p>
            </div>

            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                <TrendingDown className="w-4 h-4" />
                <span>{t("lowestMarketLabel")}</span>
              </div>
              <div className="text-xl font-black text-white">
                ₹{data.comparison.lowestMarket.modalPrice.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-agro-200">{unitQuintal}</span>
              </div>
              <p className="text-agro-200 truncate">
                {data.comparison.lowestMarket.market} ({data.comparison.lowestMarket.district})
              </p>
            </div>

            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-sky-300 font-bold">
                <SlidersHorizontal className="w-4 h-4" />
                <span>{t("averagePriceLabel")} & {t("priceSpreadLabel")}</span>
              </div>
              <div className="text-xl font-black text-white">
                ₹{data.comparison.averageModalPrice.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-agro-200">({t("averagePriceLabel")})</span>
              </div>
              <p className="text-agro-200">
                {t("priceSpreadLabel")}: <strong>₹{data.comparison.priceSpread}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <form
        onSubmit={handleFilterSubmit}
        className="max-w-5xl mx-auto bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Commodity search */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("mandiCommodityPlaceholder")}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-agro-500"
            />
          </div>

          {/* Market search */}
          <div className="relative">
            <Store className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={marketSearch}
              onChange={(e) => setMarketSearch(e.target.value)}
              placeholder={t("mandiMarketPlaceholder")}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-agro-500"
            />
          </div>

          {/* State selector */}
          <div>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full py-2 px-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-agro-500 cursor-pointer"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* District selector */}
          <div>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full py-2 px-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-agro-500 cursor-pointer"
            >
              <option value="All Districts">{t("mandiAllDistricts")}</option>
              {WEST_BENGAL_DISTRICTS.filter(d => d !== "All Districts").map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-gray-100">
          <div className="w-full sm:w-56">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full py-1.5 px-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-agro-500 cursor-pointer"
            >
              <option value="default">{t("mandiSortDefault")}</option>
              <option value="price-desc">{t("mandiSortPriceDesc")}</option>
              <option value="price-asc">{t("mandiSortPriceAsc")}</option>
              <option value="freshness">{t("mandiSortFreshness")}</option>
            </select>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedState("West Bengal");
                setSelectedDistrict("All Districts");
                setSearchTerm("");
                setMarketSearch("");
                loadPrices("West Bengal", "All Districts", "", "");
              }}
            >
              {t("btnReset")}
            </Button>
            <Button type="submit" variant="primary" size="sm">
              <Filter className="w-3.5 h-3.5 mr-1" />
              <span>{t("btnSearch")}</span>
            </Button>
          </div>
        </div>
      </form>

      {/* Results Grid */}
      {loading ? (
        <div className="p-16 text-center text-gray-500 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-agro-600" />
          <p className="text-sm font-medium">
            {locale === "bn" ? "মান্ডির পাইকারি দর লোড হচ্ছে..." : locale === "hi" ? "मंडी के थोक भाव लोड हो रहे हैं..." : "Loading agricultural mandi prices..."}
          </p>
        </div>
      ) : sortedRecords.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-gray-200 text-center max-w-md mx-auto space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="font-bold text-gray-900">
            {locale === "bn" ? "কোনো তথ্য পাওয়া যায়নি" : locale === "hi" ? "कोई रिकॉर्ड नहीं मिला" : "No Market Records Found"}
          </h3>
          <p className="text-xs text-gray-500">
            {locale === "bn"
              ? "নির্বাচিত ফিল্টারের সাথে মানানসই কোনো রেকর্ড নেই। ফিল্টার রিসেট করুন।"
              : locale === "hi"
              ? "चुने गए फ़िल्टर के अनुसार कोई मंडी रिकॉर्ड नहीं मिला।"
              : "No mandi records matched your selected criteria. Please reset filters."}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedDistrict("All Districts");
              setSearchTerm("");
              setMarketSearch("");
              loadPrices();
            }}
          >
            {t("btnReset")}
          </Button>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedRecords.map((record) => (
            <MandiCard key={record.id} record={record} />
          ))}
        </div>
      )}
    </div>
  );
}
