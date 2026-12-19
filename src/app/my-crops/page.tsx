"use client";

import { useState, useEffect } from "react";
import { 
  Sprout, 
  Plus, 
  Trash2, 
  Calendar, 
  MapPin, 
  Search, 
  Store, 
  Stethoscope, 
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useTranslation } from "@/hooks/use-translation";

export interface SavedCropItem {
  id: string;
  name: string;
  variety: string;
  plotName: string;
  landSize: string;
  sowDate: string;
  season: "Kharif" | "Rabi" | "Zaid" | "All Season";
  status: "healthy" | "warning";
}

const STORAGE_KEY = "fasal_doctor_saved_crops";

export default function MyCropsPage() {
  const { t, locale } = useTranslation();
  const { toast } = useToast();

  const [crops, setCrops] = useState<SavedCropItem[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [seasonFilter, setSeasonFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Form state
  const [cropName, setCropName] = useState("");
  const [variety, setVariety] = useState("");
  const [plotName, setPlotName] = useState("");
  const [landSize, setLandSize] = useState("");
  const [sowDate, setSowDate] = useState("");
  const [season, setSeason] = useState<"Kharif" | "Rabi" | "Zaid">("Rabi");

  const DEFAULT_INITIAL_CROPS: SavedCropItem[] = [
    {
      id: "c1",
      name: locale === "en" ? "Potato" : locale === "hi" ? "आलू" : "আলু",
      variety: locale === "en" ? "Jyoti (Kufri Jyoti)" : locale === "hi" ? "कुफरी ज्योति" : "জ্যোতি",
      plotName: locale === "en" ? "North Field - Plot 1" : locale === "hi" ? "उत्तर खेत - प्लॉट 1" : "উত্তর মাঠ - প্লট ১",
      landSize: locale === "en" ? "2.5 Bigha" : locale === "hi" ? "2.5 बीघा" : "২.৫ বিঘা",
      sowDate: "2026-11-10",
      season: "Rabi",
      status: "warning",
    },
    {
      id: "c2",
      name: locale === "en" ? "Paddy" : locale === "hi" ? "धान" : "ধান",
      variety: "Swarna (MTU-7029)",
      plotName: locale === "en" ? "Canal Plot 2" : locale === "hi" ? "नहर प्लॉट 2" : "খালপাড় জমি - প্লট ২",
      landSize: locale === "en" ? "4.0 Bigha" : locale === "hi" ? "4.0 बीघा" : "৪.০ বিঘা",
      sowDate: "2026-07-15",
      season: "Kharif",
      status: "healthy",
    },
  ];

  // Load from localStorage or defaults
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setCrops(JSON.parse(stored));
          return;
        }
      }
    } catch {}
    setCrops([]);
  }, []);

  const saveCropsState = (updated: SavedCropItem[]) => {
    setCrops(updated);
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
    } catch {}
  };

  const handleAddCrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim() || !plotName.trim()) {
      toast({
        title: locale === "bn" ? "তথ্য অসম্পূর্ণ" : locale === "hi" ? "जानकारी अधूरी है" : "Incomplete Information",
        description: locale === "bn" ? "ফসলের নাম ও প্লটের নাম অবশ্যই পূরণ করুন।" : locale === "hi" ? "फसल और प्लॉट का नाम भरें।" : "Please provide crop name and plot name.",
        type: "error",
      });
      return;
    }

    const bighaSuffix = locale === "bn" ? "বিঘা" : locale === "hi" ? "बीघा" : "Bigha";
    const defaultVariety = locale === "bn" ? "স্থানীয় জাত" : locale === "hi" ? "स्थानीय किस्म" : "Local / Common";

    const newCrop: SavedCropItem = {
      id: "crop-" + Date.now(),
      name: cropName.trim(),
      variety: variety.trim() || defaultVariety,
      plotName: plotName.trim(),
      landSize: landSize.trim() ? `${landSize.trim()} ${bighaSuffix}` : `1.0 ${bighaSuffix}`,
      sowDate: sowDate || new Date().toISOString().split("T")[0],
      season,
      status: "healthy",
    };

    const updated = [newCrop, ...crops];
    saveCropsState(updated);
    setOpenModal(false);

    toast({
      title: locale === "bn" ? "ফসল সফলভাবে যোগ হয়েছে!" : locale === "hi" ? "फसल सफलतापूर्वक जोड़ी गई!" : "Crop Added Successfully",
      description: `${cropName}`,
      type: "success",
    });

    // Reset Form
    setCropName("");
    setVariety("");
    setPlotName("");
    setLandSize("");
    setSowDate("");
  };

  const handleDeleteCrop = (id: string, name: string) => {
    const updated = crops.filter((c) => c.id !== id);
    saveCropsState(updated);
    toast({
      title: locale === "bn" ? "ফসল অপসারিত" : locale === "hi" ? "फसल हटाई गई" : "Crop Removed",
      description: `${name}`,
      type: "info",
    });
  };

  // Filter & Search Logic
  const filteredCrops = crops.filter((c) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.variety.toLowerCase().includes(query) ||
      c.plotName.toLowerCase().includes(query);

    const matchesSeason = seasonFilter === "all" || c.season === seasonFilter;
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;

    return matchesSearch && matchesSeason && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agro-100 text-agro-800 text-xs font-bold mb-1">
            <Sprout className="w-3.5 h-3.5" />
            <span>{locale === "bn" ? "আমার খামার ব্যবস্থাপনা" : locale === "hi" ? "खेत प्रबंधन" : "Field Crop Manager"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t("navCrops")}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            {locale === "bn"
              ? "আপনার আবাদি জমির প্লটসমূহ, বিঘা প্রতি হিসাব, বপনের তারিখ ও স্বাস্থ্য নিরীক্ষণ"
              : locale === "hi"
              ? "अपने खेतों के प्लॉट, क्षेत्रफल, बुवाई तिथि एवं फसल स्वास्थ्य की निगरानी करें"
              : "Track your cultivated plots, farm acreage, sowing dates, and foliar health status"}
          </p>
        </div>

        <Button onClick={() => setOpenModal(true)} variant="primary" size="md" className="rounded-2xl">
          <Plus className="w-4 h-4 mr-1" />
          <span>{locale === "bn" ? "নতুন ফসল যোগ করুন" : locale === "hi" ? "नई फसल जोड़ें" : "Add New Crop"}</span>
        </Button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={locale === "bn" ? "ফসল, জাত বা প্লটের নাম খুঁজুন..." : locale === "hi" ? "फसल या प्लॉट का नाम खोजें..." : "Search crop, variety, or plot..."}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-agro-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-agro-500"
          >
            <option value="all">{locale === "bn" ? "মৌসুম: সব" : locale === "hi" ? "मौसम: सभी" : "Season: All"}</option>
            <option value="Rabi">{locale === "bn" ? "রবি" : locale === "hi" ? "रबी" : "Rabi"}</option>
            <option value="Kharif">{locale === "bn" ? "খরিফ" : locale === "hi" ? "खरीफ" : "Kharif"}</option>
            <option value="Zaid">{locale === "bn" ? "জায়েদ" : locale === "hi" ? "जायद" : "Zaid"}</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-agro-500"
          >
            <option value="all">{locale === "bn" ? "স্বাস্থ্য: সব" : locale === "hi" ? "स्वास्थ्य: सभी" : "Health: All"}</option>
            <option value="healthy">{locale === "bn" ? "সুস্থ ও স্বাভাবিক" : locale === "hi" ? "स्वस्थ" : "Healthy"}</option>
            <option value="warning">{locale === "bn" ? "রোগ ঝুঁকি" : locale === "hi" ? "निगरानी आवश्यक" : "Attention Needed"}</option>
          </select>
        </div>
      </div>

      {/* Crops List Grid */}
      {filteredCrops.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-gray-200 text-center max-w-md mx-auto space-y-4 shadow-sm">
          <div className="w-14 h-14 bg-agro-50 text-agro-700 rounded-2xl flex items-center justify-center mx-auto text-2xl">
            🌾
          </div>
          <h3 className="font-bold text-gray-900 text-base">
            {locale === "bn" ? "কোনো সংরক্ষিত ফসল নেই" : locale === "hi" ? "कोई फसल सहेजी नहीं गई" : "No Saved Crops"}
          </h3>
          <p className="text-xs text-gray-500">
            {locale === "bn"
              ? "আপনার কোনো ফসল এখনও যুক্ত করা হয়নি। নতুন প্লট যোগ করুন অথবা নমুনা প্লট লোড করুন।"
              : locale === "hi"
              ? "आपने अभी कोई फसल नहीं जोड़ी है। नया प्लॉट जोड़ें या डेमो लोड करें।"
              : "No crops added to your plots yet. Add a new crop or load demo reference plots."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
            <Button variant="primary" size="sm" onClick={() => setOpenModal(true)}>
              <Plus className="w-4 h-4 mr-1" />
              <span>{locale === "bn" ? "প্রথম ফসল যুক্ত করুন" : locale === "hi" ? "पहली फसल जोड़ें" : "Add First Crop"}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => saveCropsState(DEFAULT_INITIAL_CROPS)}
            >
              <span>{locale === "bn" ? "নমুনা প্লট লোড করুন" : locale === "hi" ? "नमूना प्लॉट लोड करें" : "Load Sample Plots"}</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCrops.map((crop) => (
            <Card key={crop.id} className="hover:shadow-md transition-all border border-gray-200 rounded-3xl overflow-hidden flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant={crop.status === "healthy" ? "success" : "warning"} className="text-[10px]">
                    {crop.status === "healthy"
                      ? (locale === "bn" ? "✓ সুস্থ ও স্বাভাবিক" : locale === "hi" ? "✓ स्वस्थ" : "✓ Healthy")
                      : (locale === "bn" ? "⚠️ রোগ ঝুঁকি" : locale === "hi" ? "⚠️ निगरानी आवश्यक" : "⚠️ Needs Attention")}
                  </Badge>
                  <button
                    onClick={() => handleDeleteCrop(crop.id, crop.name)}
                    className="text-gray-400 hover:text-red-600 p-1 rounded-lg transition-colors"
                    title={t("btnDelete")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <CardTitle className="text-lg mt-2 text-gray-900">{crop.name}</CardTitle>
                <p className="text-xs text-agro-700 font-semibold">{t("mandiVariety")}: {crop.variety}</p>
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                <div className="p-3 bg-gray-50 rounded-2xl space-y-1.5 text-xs text-gray-600 border border-gray-100">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-agro-600 shrink-0" />
                    <span>
                      {locale === "bn" ? "প্লট:" : locale === "hi" ? "प्लॉट:" : "Plot:"} <strong>{crop.plotName}</strong> ({crop.landSize})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>
                      {locale === "bn" ? "বপন তারিখ:" : locale === "hi" ? "बुवाई तिथि:" : "Sow Date:"} {crop.sowDate} • {crop.season}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2 border-t border-gray-100">
                  <Link href={`/mandi?commodity=${encodeURIComponent(crop.name.split(" ")[0])}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-[11px] h-8 px-2">
                      <Store className="w-3.5 h-3.5 mr-1 text-amber-700" />
                      <span>{t("navMandi")}</span>
                    </Button>
                  </Link>
                  <Link href={`/diagnose?crop=${encodeURIComponent(crop.name.split(" ")[0])}`} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full text-[11px] h-8 px-2 bg-agro-600 hover:bg-agro-700">
                      <Stethoscope className="w-3.5 h-3.5 mr-1" />
                      <span>{t("navDiagnose")}</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Crop Modal */}
      {openModal && (
        <Dialog open={true} onOpenChange={() => setOpenModal(false)}>
          <form onSubmit={handleAddCrop} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {locale === "bn" ? "নতুন ফসল ও প্লট যোগ করুন" : locale === "hi" ? "नई फसल और खेत जोड़ें" : "Add New Crop & Field Plot"}
              </DialogTitle>
              <DialogDescription>
                {locale === "bn"
                  ? "আবাদি জমির তথ্য দিলে এআই আরও নির্ভুল প্রেসক্রিপশন ও ওষুধের মাত্রা জানাতে পারবে।"
                  : locale === "hi"
                  ? "खेत की जानकारी दर्ज करने से एआई सही दवा की मात्रा बता सकेगा।"
                  : "Accurate field acreage helps calculate exact pesticide dosages."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-700">
                  {locale === "bn" ? "ফসলের নাম *" : locale === "hi" ? "फसल का नाम *" : "Crop Name *"}
                </label>
                <Input
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  placeholder={locale === "bn" ? "যেমন: আলু, আমন ধান, পাট..." : locale === "hi" ? "जैसे: आलू, धान, सरसों..." : "e.g. Potato, Paddy, Mustard..."}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">
                    {t("mandiVariety")}
                  </label>
                  <Input
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    placeholder={locale === "bn" ? "যেমন: জ্যোতি, স্বর্ণা..." : locale === "hi" ? "जैसे: कुफरी ज्योति, स्वर्णा..." : "e.g. Kufri Jyoti..."}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">
                    {t("bighaSelectorLabel")}
                  </label>
                  <Input
                    value={landSize}
                    onChange={(e) => setLandSize(e.target.value)}
                    placeholder="2.5"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700">
                  {locale === "bn" ? "প্লটের নাম বা অবস্থান *" : locale === "hi" ? "प्लॉट का नाम *" : "Plot Name or Location *"}
                </label>
                <Input
                  value={plotName}
                  onChange={(e) => setPlotName(e.target.value)}
                  placeholder={locale === "bn" ? "যেমন: উত্তর মাঠ - প্লট ১..." : locale === "hi" ? "जैसे: उत्तर खेत - प्लॉट 1..." : "e.g. North Field - Plot 1..."}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">
                    {locale === "bn" ? "বপন তারিখ" : locale === "hi" ? "बुवाई तिथि" : "Sow Date"}
                  </label>
                  <Input
                    type="date"
                    value={sowDate}
                    onChange={(e) => setSowDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">
                    {locale === "bn" ? "মৌসুম" : locale === "hi" ? "मौसम" : "Season"}
                  </label>
                  <select
                    value={season}
                    onChange={(e) => setSeason(e.target.value as any)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-agro-500"
                  >
                    <option value="Rabi">{locale === "bn" ? "রবি" : locale === "hi" ? "रबी" : "Rabi"}</option>
                    <option value="Kharif">{locale === "bn" ? "খরিফ" : locale === "hi" ? "खरीफ" : "Kharif"}</option>
                    <option value="Zaid">{locale === "bn" ? "জায়েদ" : locale === "hi" ? "जायद" : "Zaid"}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setOpenModal(false)}>
                {t("btnCancel")}
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {t("btnSave")}
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
