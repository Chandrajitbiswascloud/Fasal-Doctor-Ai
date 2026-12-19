"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  User, 
  MapPin, 
  Save, 
  LogOut, 
  LogIn, 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { getCurrentUser, signOut } from "@/lib/supabase/auth";
import { getFarmerProfile, updateFarmerProfile } from "@/services/supabase";
import { useTranslation } from "@/hooks/use-translation";

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { t, locale } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [isGuest, setIsGuest] = useState(false);

  const [fullName, setFullName] = useState(locale === "en" ? "Subhasish Das" : locale === "hi" ? "सुभाषिश दास" : "সুভাষিশ দাস");
  const [phoneNumber, setPhoneNumber] = useState("+91 98321 45678");
  const [district, setDistrict] = useState("Hooghly");
  const [block, setBlock] = useState("Arambagh");
  const [farmSize, setFarmSize] = useState("2.5 Bigha");
  const [primaryCrops, setPrimaryCrops] = useState(locale === "en" ? "Potato, Paddy, Mustard" : locale === "hi" ? "आलू, धान, सरसों" : "আলু, ধান, সরিষা");

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      const user = await getCurrentUser();
      if (user) {
        setUserId(user.id);
        setUserEmail(user.email || "");
        setIsGuest(false);

        const profile = await getFarmerProfile(user.id);
        if (profile) {
          if (profile.full_name) setFullName(profile.full_name);
          if (profile.phone_number) setPhoneNumber(profile.phone_number);
          if (profile.district) setDistrict(profile.district);
          if (profile.block) setBlock(profile.block);
          if (profile.farm_size) setFarmSize(profile.farm_size);
        } else if (user.user_metadata) {
          if (user.user_metadata.full_name) setFullName(user.user_metadata.full_name);
          if (user.user_metadata.district) setDistrict(user.user_metadata.district);
          if (user.user_metadata.phone) setPhoneNumber(user.user_metadata.phone);
        }
      } else {
        setIsGuest(true);
      }
      setLoading(false);
    }

    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    if (userId) {
      const result = await updateFarmerProfile(userId, {
        full_name: fullName,
        phone_number: phoneNumber,
        district,
        block,
        farm_size: farmSize,
      });

      if (result) {
        toast({
          title: locale === "bn" ? "প্রোফাইল আপডেট সফল!" : locale === "hi" ? "प्रोफ़ाइल अपडेट सफल!" : "Profile Updated",
          description: locale === "bn" ? "আপনার তথ্য সংরক্ষিত হয়েছে।" : locale === "hi" ? "आपकी जानकारी सुरक्षित कर ली गई है।" : "Profile details saved successfully.",
          type: "success",
        });
      } else {
        toast({
          title: locale === "bn" ? "সংরক্ষণ সম্পন্ন" : locale === "hi" ? "सहेजा गया" : "Saved",
          description: locale === "bn" ? "তথ্য ব্রাউজারে সংরক্ষিত হয়েছে।" : locale === "hi" ? "जानकारी ब्राउज़र में सहेजी गई।" : "Saved locally.",
          type: "info",
        });
      }
    } else {
      toast({
        title: locale === "bn" ? "অতিথি প্রোফাইল" : locale === "hi" ? "अतिथि प्रोफ़ाइल" : "Guest Profile",
        description: t("guestBannerDesc"),
        type: "info",
      });
    }
    setSaving(false);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agro-100 text-agro-800 text-xs font-bold mb-1">
          <User className="w-3.5 h-3.5" />
          <span>{isGuest ? t("guestFarmerBadge") : t("verifiedFarmerBadge")}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          {t("navProfile")}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">
          {locale === "bn"
            ? "আপনার খামার ও যোগাযোগ তথ্য পরিচালনা করুন"
            : locale === "hi"
            ? "अपनी कृषि जानकारी एवं संपर्क विवरण प्रबंधित करें"
            : "Manage your farm acreage, location, and grower profile"}
        </p>
      </div>

      {isGuest && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3 shadow-xs">
          <div>
            <h4 className="font-bold text-amber-950">{t("guestBannerTitle")}</h4>
            <p className="text-amber-800 mt-0.5">{t("guestBannerDesc")}</p>
          </div>
          <Link href="/login">
            <Button size="sm" variant="outline" className="bg-white border-amber-300 text-amber-900 shrink-0">
              <LogIn className="w-3.5 h-3.5 mr-1" />
              <span>{t("navLogin")}</span>
            </Button>
          </Link>
        </div>
      )}

      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label={t("formFullName")}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t("formPhone")}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />

              <Input
                label={t("formDistrict")}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t("formBlock")}
                value={block}
                onChange={(e) => setBlock(e.target.value)}
              />

              <Input
                label={t("formFarmSize")}
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
              />
            </div>

            <Input
              label={t("formPrimaryCrops")}
              value={primaryCrops}
              onChange={(e) => setPrimaryCrops(e.target.value)}
            />

            {userEmail && (
              <Input
                label={t("formEmail")}
                value={userEmail}
                disabled
              />
            )}

            <div className="pt-4 flex items-center justify-between gap-3 border-t border-gray-100">
              {!isGuest && (
                <Button type="button" variant="outline" size="sm" onClick={handleSignOut} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  <LogOut className="w-4 h-4 mr-1" />
                  <span>{t("navLogout")}</span>
                </Button>
              )}
              <Button type="submit" variant="primary" size="md" disabled={saving} className="ml-auto">
                <Save className="w-4 h-4 mr-1" />
                <span>{saving ? t("btnUploading") : t("btnSave")}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
