"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { signUpWithEmail } from "@/lib/supabase/auth";
import { useToast } from "@/components/ui/toast";

const WEST_BENGAL_DISTRICTS = [
  "Hooghly (হুগলী)",
  "Burdwan (পূর্ব বর্ধমান)",
  "Paschim Bardhaman (পশ্চিম বর্ধমান)",
  "Nadia (নদিয়া)",
  "Purba Medinipur (পূর্ব মেদিনীপুর)",
  "Paschim Medinipur (পশ্চিম মেদিনীপুর)",
  "Darjeeling (দার্জিলিং)",
  "Jalpaiguri (জলপাইগুড়ি)",
  "Alipurduar (আলিপুরদুয়ার)",
  "Cooch Behar (কোচবিহার)",
  "Malda (মালদা)",
  "Murshidabad (মুর্শিদাবাদ)",
  "Uttar Dinajpur (উত্তর দিনাজপুর)",
  "Dakshin Dinajpur (দক্ষিণ দিনাজপুর)",
  "Bankura (বাঁকুড়া)",
  "Purulia (পুরুলিয়া)",
  "Birbhum (বীরভূম)",
  "Howrah (হাওড়া)",
  "North 24 Parganas (উত্তর ২৪ পরগনা)",
  "South 24 Parganas (দক্ষিণ ২৪ পরগনা)",
  "Jhargram (ঝাড়গ্রাম)",
  "Kalimpong (কালিম্পং)",
];

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Hooghly (হুগলী)");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    setLoading(true);

    try {
      const cleanDistrict = district.split(" ")[0];
      const { data, error } = await signUpWithEmail(email, password, {
        full_name: fullName,
        district: cleanDistrict,
        phone,
        state: "West Bengal",
      });

      if (error) {
        setErrorMsg(error.message || "নিবন্ধন সম্পন্ন করা যায়নি।");
        toast({
          title: "নিবন্ধন ত্রুটি",
          description: error.message,
          type: "error",
        });
        return;
      }

      toast({
        title: "নিবন্ধন সফল!",
        description: "আপনার কৃষক অ্যাকাউন্ট তৈরি হয়েছে।",
        type: "success",
      });
      router.push("/dashboard");
    } catch (err: any) {
      setErrorMsg("সার্ভারে ত্রুটি হয়েছে। পুনরায় চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-agro-600 text-white flex items-center justify-center mx-auto text-2xl shadow-sm">
          🌱
        </div>
        <h1 className="text-2xl font-black text-gray-900">কৃষক নিবন্ধন (Farmer Registration)</h1>
        <p className="text-xs text-gray-500">
          বিনা মূল্যে অ্যাকাউন্ট তৈরি করুন এবং পান ব্যক্তিগত খামার সহায়তা
        </p>
      </div>

      <Card className="border border-gray-200 shadow-md">
        <CardContent className="p-6 sm:p-8 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="পূর্ণ নাম (Full Name)"
              placeholder="যেমন: সুভাষিশ দাস"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <Input
              label="ফোন নম্বর (Mobile Number)"
              placeholder="+91 98321 00000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                জেলা (District)
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-agro-500 cursor-pointer"
              >
                {WEST_BENGAL_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="ইমেইল (Email Address)"
              type="email"
              placeholder="farmer@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="পাসওয়ার্ড (Password - min 6 chars)"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button type="submit" variant="primary" size="md" className="w-full mt-2" disabled={loading}>
              {loading ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "নিবন্ধন সম্পন্ন করুন / Register"}
            </Button>
          </form>

          <div className="pt-4 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-600">
              ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
              <Link href="/login" className="font-bold text-agro-700 hover:underline">
                লগইন করুন
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

