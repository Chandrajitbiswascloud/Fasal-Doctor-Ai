"use client";

import { useState } from "react";
import { Settings, Globe, Bell, WifiOff, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { SUPPORTED_LANGUAGES } from "@/lib/constants";
import { useTranslation } from "@/hooks/use-translation";
import { useToast } from "@/components/ui/toast";

export default function SettingsPage() {
  const { locale, setLocale, t } = useTranslation();
  const { toast } = useToast();

  const [diseaseAlerts, setDiseaseAlerts] = useState(true);
  const [mandiAlerts, setMandiAlerts] = useState(true);
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [lowDataMode, setLowDataMode] = useState(true);

  const handleClearCache = () => {
    try {
      localStorage.clear();
      toast({
        title: locale === "bn" ? "ক্যাশ পরিষ্কার হয়েছে!" : locale === "hi" ? "कैश साफ हो गया!" : "Cache Cleared!",
        description: locale === "bn" ? "অ্যাপের স্থানীয় ক্যাশ ডেটা মুছে ফেলা হয়েছে।" : locale === "hi" ? "स्थानीय डेटा हटा दिया गया है।" : "Local offline cache successfully cleared.",
        type: "success",
      });
    } catch {
      toast({
        title: t("errorGeneral"),
        type: "error",
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-bold mb-1">
          <Settings className="w-3.5 h-3.5" />
          <span>{t("navSettings")}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          {t("navSettings")}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">
          {locale === "bn"
            ? "ভাষা, বিজ্ঞপ্তি এবং ইন্টারনেট ডেটা সংরক্ষণের সেটিংস নিয়ন্ত্রণ করুন"
            : locale === "hi"
            ? "भाषा, अलर्ट और इंटरनेट डेटा प्राथमिकताएं नियंत्रित करें"
            : "Manage language preferences, field notices, and network data usage"}
        </p>
      </div>

      {/* Language Preference Card */}
      <Card className="border border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="w-5 h-5 text-agro-600" />
            <span>{locale === "bn" ? "ভাষার পছন্দ" : locale === "hi" ? "भाषा का चयन" : "Language Selection"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-gray-500">
            {locale === "bn"
              ? "আপনার পছন্দের ভাষা নির্বাচন করুন। পুরো অ্যাপ্লিকেশন এই ভাষায় প্রদর্শিত হবে।"
              : locale === "hi"
              ? "अपनी पसंदीदा भाषा चुनें। पूरा एप्लिकेशन इस भाषा में दिखाई देगा।"
              : "Select your preferred language. The entire application interface will adapt."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = locale === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLocale(lang.code);
                    toast({
                      title: lang.code === "bn" ? "ভাষা পরিবর্তিত হয়েছে!" : lang.code === "hi" ? "भाषा बदल गई है!" : "Language Updated!",
                      description: `${lang.label} (${lang.englishName})`,
                      type: "success",
                    });
                  }}
                  className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    isSelected
                      ? "border-agro-600 bg-agro-50/70 text-agro-900 font-bold shadow-xs"
                      : "border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
                  }`}
                >
                  <div>
                    <span className="text-base block">{lang.label}</span>
                    <span className="text-xs text-gray-400 font-normal">{lang.englishName}</span>
                  </div>
                  {isSelected && <Check className="w-5 h-5 text-agro-600" />}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Notifications Card */}
      <Card className="border border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-5 h-5 text-agro-600" />
            <span>{locale === "bn" ? "বিজ্ঞপ্তি ও সতর্কতা" : locale === "hi" ? "सूचनाएं एवं अलर्ट" : "Alerts & Notifications"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold text-gray-900 block">
                {locale === "bn" ? "রোগের প্রাদুর্ভাব সতর্কতা" : locale === "hi" ? "रोग प्रकोप चेतावनी" : "Outbreak Warnings"}
              </span>
              <span className="text-xs text-gray-500">
                {locale === "bn" ? "আপনার জেলায় নাবি ধসা বা পোকার আক্রমণ ঘটলে সতর্কতা" : locale === "hi" ? "जिले में रोग प्रकोप होने पर सूचना" : "Alerts for district disease risks"}
              </span>
            </div>
            <input
              type="checkbox"
              checked={diseaseAlerts}
              onChange={(e) => setDiseaseAlerts(e.target.checked)}
              className="w-4 h-4 text-agro-600 rounded"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div>
              <span className="text-sm font-semibold text-gray-900 block">
                {locale === "bn" ? "দৈনিক মান্ডি দর নোটিফিকেশন" : locale === "hi" ? "दैनिक मंडी भाव सूचना" : "Daily Mandi Rates"}
              </span>
              <span className="text-xs text-gray-500">
                {locale === "bn" ? "সকালের নিলাম শেষ হলে পাইকারি দর আপডেট" : locale === "hi" ? "सुबह की नीलामी के बाद थोक भाव अपडेट" : "Morning auction updates"}
              </span>
            </div>
            <input
              type="checkbox"
              checked={mandiAlerts}
              onChange={(e) => setMandiAlerts(e.target.checked)}
              className="w-4 h-4 text-agro-600 rounded"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div>
              <span className="text-sm font-semibold text-gray-900 block">
                {locale === "bn" ? "কীটনাশক ছিটানোর আবহাওয়া সতর্কতা" : locale === "hi" ? "दवा छिड़काव मौसम सलाह" : "Foliar Spray Weather Alert"}
              </span>
              <span className="text-xs text-gray-500">
                {locale === "bn" ? "বৃষ্টির সম্ভাবনা থাকলে ওষুধ ছিটানো বন্ধের নির্দেশ" : locale === "hi" ? "बारिश की संभावना होने पर छिड़काव न करने की सलाह" : "Advisories when rain or wind risks occur"}
              </span>
            </div>
            <input
              type="checkbox"
              checked={weatherAlerts}
              onChange={(e) => setWeatherAlerts(e.target.checked)}
              className="w-4 h-4 text-agro-600 rounded"
            />
          </div>
        </CardContent>
      </Card>

      {/* Offline & Cache Card */}
      <Card className="border border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <WifiOff className="w-5 h-5 text-agro-600" />
            <span>{locale === "bn" ? "অফলাইন ও ক্যাশ ব্যবস্থাপনা" : locale === "hi" ? "ऑफ़लाइन एवं डेटा बचत" : "Offline & Storage"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold text-gray-900 block">
                {locale === "bn" ? "কম ডেটা খরচ মোড (Low-Data Mode)" : locale === "hi" ? "कम डेटा खपत मोड" : "Low Data Mode"}
              </span>
              <span className="text-xs text-gray-500">
                {locale === "bn" ? "ধীরগতির ইন্টারনেটে ছবি সংকুচিত করে আপলোড করবে" : locale === "hi" ? "धीमे इंटरनेट पर फोटो कंप्रेस कर अपलोड करेगा" : "Compress images on slow 2G/3G connections"}
              </span>
            </div>
            <input
              type="checkbox"
              checked={lowDataMode}
              onChange={(e) => setLowDataMode(e.target.checked)}
              className="w-4 h-4 text-agro-600 rounded"
            />
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold text-gray-900 block">
                {locale === "bn" ? "স্থানীয় ক্যাশ মুছে ফেলুন" : locale === "hi" ? "लोकल कैश साफ करें" : "Clear Local Cache"}
              </span>
              <span className="text-xs text-gray-500">
                {locale === "bn" ? "অফলাইন সংরক্ষণ ও পুরনো মান্ডি রেকর্ড পরিষ্কার করবে" : locale === "hi" ? "ऑफ़लाइन डेटा और पुराने रिकॉर्ड हटाएगा" : "Purge temporary offline records"}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={handleClearCache} className="text-red-600 border-red-200 hover:bg-red-50">
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              <span>{t("btnDelete")}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
