"use client";

import Link from "next/link";
import { 
  Stethoscope, 
  Store, 
  CloudSun, 
  Sprout, 
  AlertTriangle, 
  ArrowRight, 
  Phone,
  MessageSquareQuote
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWeather } from "@/hooks/use-weather";
import { useTranslation } from "@/hooks/use-translation";

export default function DashboardPage() {
  const { weather, advisory, loading: weatherLoading } = useWeather();
  const { t, locale } = useTranslation();

  const registeredCrops = [
    {
      id: "1",
      name: locale === "en" ? "Jyoti Potato" : locale === "hi" ? "ज्योति आलू" : "আলু (জ্যোতি)",
      plot: locale === "en" ? "Arambagh - Plot 1 (2.5 Bigha)" : locale === "hi" ? "आरामबाग - प्लॉट 1 (2.5 बीघा)" : "আরামবাগ - প্লট ১ (২.৫ বিঘা)",
      stage: locale === "en" ? "Tuber Bulking" : locale === "hi" ? "कंद वृद्धि" : "কন্দ বৃদ্ধি",
      health: locale === "en" ? "Late Blight Risk" : locale === "hi" ? "झुलसा जोखिम" : "নাবি ধসা ঝুঁকি",
      healthStatus: "warning" as const,
    },
    {
      id: "2",
      name: locale === "en" ? "Swarna Paddy" : locale === "hi" ? "स्वर्णा धान" : "স্বর্ণা ধান",
      plot: locale === "en" ? "Katwa - Plot 2 (4.0 Bigha)" : locale === "hi" ? "कटवा - प्लॉट 2 (4.0 बीघा)" : "কাটোয়া - প্লট ২ (৪.০ বিঘা)",
      stage: locale === "en" ? "Grain Formation" : locale === "hi" ? "दाना भराव" : "দানা গঠন",
      health: locale === "en" ? "Healthy" : locale === "hi" ? "स्वस्थ" : "সুস্থ",
      healthStatus: "good" as const,
    },
    {
      id: "3",
      name: locale === "en" ? "Yellow Mustard" : locale === "hi" ? "पीली सरसों" : "হলুদ সরিষা",
      plot: locale === "en" ? "Malda - Plot 3 (1.5 Bigha)" : locale === "hi" ? "मालदा - प्लॉट 3 (1.5 बीघा)" : "মালদা - প্লট ৩ (১.৫ বিঘা)",
      stage: locale === "en" ? "Flowering" : locale === "hi" ? "फूल आना" : "ফুল ফোটা",
      health: locale === "en" ? "Healthy" : locale === "hi" ? "स्वस्थ" : "সুস্থ",
      healthStatus: "good" as const,
    },
  ];

  const recentAlerts = [
    {
      id: "a1",
      title: locale === "en" ? "Potato Late Blight Agro Alert (Hooghly & Burdwan)" : locale === "hi" ? "आलू पछेती झुलसा चेतावनी (हुगली व बर्दवान)" : "আলুর নাবি ধসা সতর্কতা (হুগলী ও বর্ধমান)",
      desc: locale === "en" ? "Relative humidity > 90% during night. Apply prophylactic Trichoderma or Mancozeb as fog clears." : locale === "hi" ? "रात में आर्द्रता 90% से अधिक। कोहरा छंटने पर ट्राइकोडर्मा या मैनकोजेब का छिड़काव करें।" : "গত ২ দিন ধরে রাতের আর্দ্রতা ৯০% ছাড়িয়েছে। কুয়াশা কাটার পর ট্রাইকোডার্মা বা ম্যানকোজেব স্প্রে করার পরামর্শ।",
      type: "warning",
      date: locale === "en" ? "Today 8:30 AM" : locale === "hi" ? "आज सुबह 8:30" : "আজ সকাল ৮:৩০",
    },
    {
      id: "a2",
      title: locale === "en" ? "Minimum Support Price (MSP) Bulletin" : locale === "hi" ? "न्यूनतम समर्थन मूल्य (MSP) सूचना" : "ন্যূনতম সহায়ক মূল্য (MSP) তথ্য",
      desc: locale === "en" ? "Government MSP for Common Paddy is notified at ₹2,300 per Quintal." : locale === "hi" ? "सामान्य धान का न्यूनतम समर्थन मूल्य ₹2,300 प्रति क्विंटल तय किया गया है।" : "পশ্চিমবঙ্গে সাধারণ ধানের সরকারি সহায়ক মূল্য প্রতি কুইন্টালে ₹২,৩০০ নির্ধারিত।",
      type: "info",
      date: locale === "en" ? "Yesterday" : locale === "hi" ? "कल" : "গতকাল",
    },
  ];

  const unitQuintal = locale === "bn" ? "/ কুইন্টাল" : locale === "hi" ? "/ क्विंटल" : "/ Quintal";

  return (
    <div className="space-y-8">
      {/* Top Welcome Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-agro-800 to-agro-900 text-white p-6 sm:p-8 rounded-3xl shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-agro-200 text-xs font-semibold mb-2">
            <span>{t("appName")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {locale === "bn" ? "নমস্কার, সুভাষিশ বাবু!" : locale === "hi" ? "नमस्ते, सुभाषिश जी!" : "Welcome, Farmer!"}
          </h1>
          <p className="text-sm text-agro-100 mt-1">
            {locale === "bn"
              ? "হুগলী, পশ্চিমবঙ্গ • আজ আপনার খামারের স্বাস্থ্য ও বাজার পরামর্শ একনজরে"
              : locale === "hi"
              ? "हुगली, पश्चिम बंगाल • आज आपके खेत का स्वास्थ्य एवं मंडी भाव एक नज़र में"
              : "Hooghly, West Bengal • Today's farm health and market advisories at a glance"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/diagnose">
            <Button size="md" className="bg-white text-agro-900 hover:bg-agro-50 font-bold shadow-sm">
              <Stethoscope className="w-4 h-4 text-agro-700" />
              <span>{t("btnDiagnose")}</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Spray Weather Status */}
        <Card className="border border-gray-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-gray-500 text-xs mb-2">
              <span>{t("weatherBadge")}</span>
              <CloudSun className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-lg font-bold text-gray-900">
              {weatherLoading
                ? "..."
                : advisory?.status === "ideal"
                ? t("weatherIdeal")
                : advisory?.status === "caution"
                ? t("weatherCaution")
                : t("weatherUnsafe")}
            </div>
            <span className="text-[11px] text-gray-500 block mt-1">
              {weather?.windSpeed.toFixed(0) || "7"} km/h • {weather?.rainProbability || 10}%
            </span>
          </CardContent>
        </Card>

        {/* Crops under cultivation */}
        <Card className="border border-gray-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-gray-500 text-xs mb-2">
              <span>{t("navCrops")}</span>
              <Sprout className="w-4 h-4 text-agro-600" />
            </div>
            <div className="text-2xl font-black text-gray-900">
              3 {locale === "bn" ? "টি প্লট" : locale === "hi" ? "प्लॉट" : "Plots"}
            </div>
            <span className="text-[11px] text-gray-500 block mt-1">
              8.0 {locale === "bn" ? "বিঘা জমি" : locale === "hi" ? "बीघा" : "Bigha Total"}
            </span>
          </CardContent>
        </Card>

        {/* Mandi Benchmark Potato */}
        <Card className="border border-gray-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-gray-500 text-xs mb-2">
              <span>{t("tickerMandiTitle")}</span>
              <Store className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-gray-900">₹1,540</div>
            <span className="text-[11px] text-gray-500 block mt-1">{unitQuintal}</span>
          </CardContent>
        </Card>

        {/* Helpline Card */}
        <Card className="border border-agro-200 bg-agro-50/50">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-agro-800 text-xs mb-2">
              <span className="font-bold">{t("footerCallCenter")}</span>
              <Phone className="w-4 h-4 text-agro-600" />
            </div>
            <div className="text-xl font-black text-agro-900">1800-180-1551</div>
            <span className="text-[10px] text-agro-700 block mt-1">{t("footerHelplineDesc")}</span>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: My Crops Status & Outbreak Warnings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Registered Plots Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {locale === "bn" ? "আমার ফসলের বর্তমান অবস্থা" : locale === "hi" ? "फसलों की वर्तमान स्थिति" : "Cultivated Plots & Health"}
                </h3>
                <p className="text-xs text-gray-500">
                  {locale === "bn" ? "খামারের নিয়মিত পর্যবেক্ষণ ও রোগ ঝুঁকি" : locale === "hi" ? "खेत की निगरानी एवं रोग जोखिम" : "Field monitoring and disease prevention"}
                </p>
              </div>
              <Link href="/my-crops" className="text-xs font-bold text-agro-700 hover:underline flex items-center gap-1">
                <span>{locale === "bn" ? "সব দেখুন" : locale === "hi" ? "सभी देखें" : "View All"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {registeredCrops.map((crop) => (
                <div key={crop.id} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{crop.name}</h4>
                    <p className="text-xs text-gray-500">{crop.plot} • {crop.stage}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={crop.healthStatus === "good" ? "success" : "warning"}>
                      {crop.health}
                    </Badge>
                    <Link href="/diagnose">
                      <Button variant="outline" size="sm">{t("btnDiagnose")}</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Regional Advisory Bulletins */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span>
                {locale === "bn" ? "কৃষি সতর্কতা ও অ্যাডভাইজরি (BCKV Bulletin)" : locale === "hi" ? "कृषि मौसम चेतावनी (BCKV बुलेटिन)" : "Regional Agro-Advisory Bulletin"}
              </span>
            </h3>

            <div className="space-y-3">
              {recentAlerts.map((alert) => (
                <div key={alert.id} className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-sm text-amber-950">{alert.title}</h5>
                    <span className="text-[10px] text-amber-800 font-medium">{alert.date}</span>
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">{alert.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Quick Tools & AI Assistant Teaser */}
        <div className="space-y-6">
          {/* Krishi Sathi Chat Card */}
          <div className="bg-gradient-to-br from-agro-50 via-white to-earth-50 p-6 rounded-3xl border border-agro-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-agro-600 text-white flex items-center justify-center text-xl shadow-sm">
              <MessageSquareQuote className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-gray-900 text-base">{t("assistantTitle")}</h4>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                {t("assistantSubtitle")}
              </p>
            </div>
            <Link href="/assistant" className="block">
              <Button variant="primary" size="md" className="w-full">
                <span>{t("askAssistantBtn")}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Mandi Price Quick Link */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-gray-900">{t("mandiTitle")}</h4>
              <Link href="/mandi" className="text-xs font-bold text-agro-700 hover:underline">
                {locale === "bn" ? "সকল মান্ডি" : locale === "hi" ? "सभी मंडियां" : "All Markets"}
              </Link>
            </div>
            <div className="divide-y divide-gray-100 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span>Katwa (Paddy / Swarna)</span>
                <span className="font-bold text-gray-900">₹2,250 {unitQuintal}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span>Krishnanagar (Jute / TD-5)</span>
                <span className="font-bold text-gray-900">₹5,450 {unitQuintal}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span>Mecheda (Brinjal)</span>
                <span className="font-bold text-gray-900">₹2,100 {unitQuintal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
