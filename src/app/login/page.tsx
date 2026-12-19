"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { signInWithEmail } from "@/lib/supabase/auth";
import { useToast } from "@/components/ui/toast";
import { useTranslation } from "@/hooks/use-translation";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { t, locale } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const { error } = await signInWithEmail(email, password);

      if (error) {
        setErrorMsg(error.message);
        toast({
          title: locale === "bn" ? "লগইন ব্যর্থ হয়েছে" : locale === "hi" ? "लॉगिन विफल" : "Login Failed",
          description: error.message,
          type: "error",
        });
        return;
      }

      toast({
        title: locale === "bn" ? "স্বাগতম!" : locale === "hi" ? "स्वागत है!" : "Welcome back!",
        description: locale === "bn" ? "সফলভাবে লগইন হয়েছে।" : locale === "hi" ? "सफलतापूर्वक लॉगिन हो गया।" : "Signed in successfully.",
        type: "success",
      });
      router.push("/dashboard");
    } catch {
      setErrorMsg(t("errorNetwork"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-agro-600 text-white flex items-center justify-center mx-auto text-2xl shadow-sm">
          🌾
        </div>
        <h1 className="text-2xl font-black text-gray-900">{t("navLogin")}</h1>
        <p className="text-xs text-gray-500">
          {locale === "bn"
            ? "আপনার সংরক্ষিত ফসল রেকর্ড ও খামার খাতা দেখতে লগইন করুন"
            : locale === "hi"
            ? "फसल रिकॉर्ड और इतिहास देखने के लिए लॉग इन करें"
            : "Sign in to access your saved field records and prescriptions"}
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

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label={t("formEmail")}
              type="email"
              placeholder="farmer@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label={t("formPassword")}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="flex items-center justify-between text-xs">
              <Link href="/forgot-password" className="text-agro-700 font-semibold hover:underline">
                {locale === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : locale === "hi" ? "पासवर्ड भूल गए?" : "Forgot Password?"}
              </Link>
            </div>

            <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
              {loading ? t("btnUploading") : t("navLogin")}
            </Button>
          </form>

          <div className="pt-2 text-center text-xs text-gray-500 border-t border-gray-100">
            <Link href="/register" className="text-agro-700 font-bold hover:underline">
              {locale === "bn" ? "নতুন কৃষক? অ্যাকাউন্ট তৈরি করুন" : locale === "hi" ? "नया खाता बनाएं" : "New Farmer? Create an Account"}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
