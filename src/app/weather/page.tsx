"use client";

import { useState, useMemo } from "react";
import { useWeather } from "@/hooks/use-weather";
import { WeatherCard } from "@/components/weather-card";
import {
  CloudSun,
  RefreshCw,
  Search,
  MapPin,
  Wind,
  Droplets,
  Thermometer,
  CloudRain,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ArrowUpRight,
  SlidersHorizontal,
  X,
  Compass,
} from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import { CityWeatherConfig, CityWeatherReport } from "@/types/weather";

export default function WeatherPage() {
  const { weather, advisory, selectedCity, cities, selectCity, refreshWeather, loading, error } =
    useWeather();
  const { t, locale } = useTranslation();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<"all" | "West Bengal" | "Other">("all");

  const getCityName = (city: CityWeatherConfig) => {
    if (locale === "bn") return city.nameBn || city.nameEn;
    if (locale === "hi") return city.nameHi || city.nameEn;
    return city.nameEn;
  };

  const getStateName = (state: string) => {
    if (locale === "bn") {
      switch (state) {
        case "West Bengal":
          return "পশ্চিমবঙ্গ";
        case "Bihar":
          return "বিহার";
        case "Odisha":
          return "ওড়িশা";
        case "Assam":
          return "আসাম";
        case "Jharkhand":
          return "ঝাড়খণ্ড";
        case "Delhi":
          return "দিল্লি";
        case "Punjab":
          return "পাঞ্জাব";
        case "Haryana":
          return "হরিয়ানা";
        case "Uttar Pradesh":
          return "উত্তর প্রদেশ";
        case "Madhya Pradesh":
          return "মধ্য প্রদেশ";
        case "Gujarat":
          return "গুজরাট";
        case "Telangana":
          return "তেলেঙ্গানা";
        case "Karnataka":
          return "কর্ণাটক";
        case "Tamil Nadu":
          return "তামিলনাড়ু";
        default:
          return state;
      }
    } else if (locale === "hi") {
      switch (state) {
        case "West Bengal":
          return "पश्चिम बंगाल";
        case "Bihar":
          return "बिहार";
        case "Odisha":
          return "ओडिशा";
        case "Assam":
          return "असम";
        case "Jharkhand":
          return "झारखंड";
        case "Delhi":
          return "दिल्ली";
        case "Punjab":
          return "पंजाब";
        case "Haryana":
          return "हरियाणा";
        case "Uttar Pradesh":
          return "उत्तर प्रदेश";
        case "Madhya Pradesh":
          return "मध्य प्रदेश";
        case "Gujarat":
          return "गुजरात";
        case "Telangana":
          return "तेलंगाना";
        case "Karnataka":
          return "कर्नाटक";
        case "Tamil Nadu":
          return "तमिलनाडु";
        default:
          return state;
      }
    }
    return state;
  };

  // Filter cities by search term and selected region
  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cities.filter((item) => {
      // Region check
      if (selectedRegion === "West Bengal" && item.city.region !== "West Bengal") {
        return false;
      }
      if (selectedRegion === "Other" && item.city.region === "West Bengal") {
        return false;
      }

      // Query check
      if (!q) return true;
      const matchNameEn = item.city.nameEn.toLowerCase().includes(q);
      const matchNameBn = item.city.nameBn.toLowerCase().includes(q);
      const matchNameHi = item.city.nameHi.toLowerCase().includes(q);
      const matchState = item.city.state.toLowerCase().includes(q);
      const matchRegion = item.city.region.toLowerCase().includes(q);

      return matchNameEn || matchNameBn || matchNameHi || matchState || matchRegion;
    });
  }, [cities, searchQuery, selectedRegion]);

  // City counts by status
  const statusCounts = useMemo(() => {
    let ideal = 0;
    let caution = 0;
    let unsafe = 0;
    cities.forEach((c) => {
      if (c.advisory.status === "ideal") ideal++;
      else if (c.advisory.status === "caution") caution++;
      else if (c.advisory.status === "unsafe") unsafe++;
    });
    return { total: cities.length, ideal, caution, unsafe };
  }, [cities]);

  const handleCitySelect = (cityId: string) => {
    selectCity(cityId);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  const getStatusBadge = (status: "ideal" | "caution" | "unsafe") => {
    switch (status) {
      case "ideal":
        return {
          label: t("weatherIdeal"),
          className: "bg-emerald-50 text-emerald-800 border-emerald-200",
          icon: CheckCircle,
          iconColor: "text-emerald-600",
        };
      case "caution":
        return {
          label: t("weatherCaution"),
          className: "bg-amber-50 text-amber-800 border-amber-200",
          icon: AlertTriangle,
          iconColor: "text-amber-600",
        };
      case "unsafe":
        return {
          label: t("weatherUnsafe"),
          className: "bg-rose-50 text-rose-800 border-rose-200",
          icon: XCircle,
          iconColor: "text-rose-600",
        };
    }
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
          <CloudSun className="w-3.5 h-3.5 text-blue-600" />
          <span>{t("weatherBadge")}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          {t("weatherTitle")}
        </h1>
        <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
          {t("weatherSubtitle")}
        </p>
      </div>

      {/* Quick City Selector Chips */}
      {cities.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-agro-600" />
              {locale === "bn"
                ? "দ্রুত শহর নির্বাচন করুন"
                : locale === "hi"
                ? "त्वरित शहर चुनें"
                : "Quick Select Hub"}
            </span>
            <button
              onClick={() => refreshWeather(selectedCity?.id || "kolkata")}
              disabled={loading}
              className="text-xs font-semibold text-agro-600 hover:text-agro-700 flex items-center gap-1 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>
                {locale === "bn"
                  ? "রিফ্রেশ করুন"
                  : locale === "hi"
                  ? "रीफ्रेश करें"
                  : "Refresh Live"}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {cities
              .filter((c) => c.city.isPrimary || ["kolkata", "burdwan", "siliguri", "patna", "delhi"].includes(c.city.id))
              .map(({ city }) => {
                const isSelected = selectedCity?.id === city.id;
                return (
                  <button
                    key={city.id}
                    onClick={() => handleCitySelect(city.id)}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                      isSelected
                        ? "bg-agro-600 text-white shadow-sm ring-2 ring-agro-600 ring-offset-1"
                        : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    {getCityName(city)}
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* Primary Forecast & Foliar Advisory Card */}
      {loading && !weather ? (
        <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-agro-600" />
          <p className="text-sm font-medium">
            {locale === "bn"
              ? "আবহাওয়ার পরিমাপক তথ্য সংগ্রহ করা হচ্ছে..."
              : locale === "hi"
              ? "मौसम की जानकारी लोड हो रही है..."
              : "Fetching real-time agricultural weather metrics..."}
          </p>
        </div>
      ) : error && !weather ? (
        <div className="p-6 text-center text-red-600 bg-red-50 rounded-2xl border border-red-200 max-w-xl mx-auto">
          {error}
        </div>
      ) : weather && advisory ? (
        <div className="max-w-4xl mx-auto">
          <WeatherCard forecast={weather} advisory={advisory} />
        </div>
      ) : null}

      {/* Multi-City Weather & Spray Forecast Section */}
      <div className="max-w-6xl mx-auto pt-6 border-t border-gray-200 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-agro-600 mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{t("targetRegion")}</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              {t("weatherAllCitiesTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              {t("weatherAllCitiesSubtitle")}
            </p>
          </div>

          {/* Quick Stats Pills */}
          {statusCounts.total > 0 && (
            <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {locale === "bn"
                    ? `অনুকূল: ${statusCounts.ideal}`
                    : locale === "hi"
                    ? `अनुकूल: ${statusCounts.ideal}`
                    : `Ideal: ${statusCounts.ideal}`}
                </span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  {locale === "bn"
                    ? `সতর্কতা: ${statusCounts.caution}`
                    : locale === "hi"
                    ? `सावधानी: ${statusCounts.caution}`
                    : `Caution: ${statusCounts.caution}`}
                </span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5 text-rose-600" />
                <span>
                  {locale === "bn"
                    ? `ঝুঁকিপূর্ণ: ${statusCounts.unsafe}`
                    : locale === "hi"
                    ? `असुरक्षित: ${statusCounts.unsafe}`
                    : `Unsafe: ${statusCounts.unsafe}`}
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Filter Controls: Search & Region Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("weatherSearchCity")}
              className="w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-agro-500 text-gray-900"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Region Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl shrink-0">
            <button
              onClick={() => setSelectedRegion("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedRegion === "all"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {t("weatherRegionAll")}
            </button>
            <button
              onClick={() => setSelectedRegion("West Bengal")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedRegion === "West Bengal"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {t("weatherRegionWB")}
            </button>
            <button
              onClick={() => setSelectedRegion("Other")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedRegion === "Other"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {t("weatherRegionOther")}
            </button>
          </div>
        </div>

        {/* Cities Grid */}
        {filteredCities.length === 0 ? (
          <div className="text-center py-12 px-4 bg-gray-50 rounded-2xl border border-gray-200">
            <SlidersHorizontal className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-gray-700">
              {locale === "bn"
                ? "কোন শহর বা জেলা পাওয়া যায়নি"
                : locale === "hi"
                ? "कोई शहर या जिला नहीं मिला"
                : "No matching cities or districts found"}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {locale === "bn"
                ? "অনুগ্রহ করে বানান পরীক্ষা করুন অথবা ফিল্টার পরিবর্তন করুন।"
                : locale === "hi"
                ? "कृपया वर्तनी की जांच करें या फ़िल्टर बदलें।"
                : "Try adjusting your search query or region filter."}
            </p>
            {(searchQuery || selectedRegion !== "all") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedRegion("all");
                }}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                <span>
                  {locale === "bn"
                    ? "সমস্ত ফিল্টার মুছুন"
                    : locale === "hi"
                    ? "फ़िल्टर साफ़ करें"
                    : "Reset filters"}
                </span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCities.map((item: CityWeatherReport) => {
              const { city, forecast, advisory: itemAdvisory } = item;
              const isSelected = selectedCity?.id === city.id;
              const badge = getStatusBadge(itemAdvisory.status);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={city.id}
                  onClick={() => handleCitySelect(city.id)}
                  className={`group relative bg-white rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between hover:shadow-md ${
                    isSelected
                      ? "border-agro-500 ring-2 ring-agro-500/20 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div>
                    {/* Card Top: City Name, State, Status Badge */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-base font-extrabold text-gray-900 group-hover:text-agro-700 transition-colors flex items-center gap-1.5">
                          <span>{getCityName(city)}</span>
                          {isSelected && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-agro-100 text-agro-800 font-bold">
                              {locale === "bn"
                                ? "সক্রিয়"
                                : locale === "hi"
                                ? "सक्रिय"
                                : "Active"}
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {getStateName(city.state)} • {city.region}
                        </p>
                      </div>

                      <div
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold shrink-0 ${badge.className}`}
                      >
                        <BadgeIcon className={`w-3.5 h-3.5 ${badge.iconColor}`} />
                        <span>{badge.label}</span>
                      </div>
                    </div>

                    {/* Meteorological Numbers Grid */}
                    <div className="grid grid-cols-4 gap-2 py-3 px-2 rounded-xl bg-gray-50 border border-gray-100 text-center mb-3">
                      <div>
                        <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 mb-0.5">
                          <Thermometer className="w-3 h-3 text-rose-500" />
                        </div>
                        <span className="text-xs font-extrabold text-gray-900">
                          {forecast.temperature.toFixed(0)}°C
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 mb-0.5">
                          <Wind className="w-3 h-3 text-blue-500" />
                        </div>
                        <span className="text-xs font-extrabold text-gray-900">
                          {forecast.windSpeed.toFixed(0)} km/h
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 mb-0.5">
                          <Droplets className="w-3 h-3 text-cyan-500" />
                        </div>
                        <span className="text-xs font-extrabold text-gray-900">
                          {forecast.humidity}%
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 mb-0.5">
                          <CloudRain className="w-3 h-3 text-indigo-500" />
                        </div>
                        <span className="text-xs font-extrabold text-gray-900">
                          {forecast.rainProbability}%
                        </span>
                      </div>
                    </div>

                    {/* Advisory Headline */}
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {itemAdvisory.headline}
                    </p>
                  </div>

                  {/* Card Bottom: Click to select action */}
                  <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-agro-600 group-hover:text-agro-700">
                    <span>{t("weatherSelectCity")}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
