"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { resetPasswordForEmail } from "@/lib/supabase/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const { error } = await resetPasswordForEmail(email);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSubmitted(true);
    } catch {
      setErrorMsg("সার্ভারে ত্রুটি হয়েছে। পুনরায় চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-earth-100 text-earth-800 flex items-center justify-center mx-auto text-2xl shadow-sm">
          <KeyRound className="w-7 h-7 text-agro-700" />
        </div>
        <h1 className="text-2xl font-black text-gray-900">পাসওয়ার্ড পুনরুদ্ধার (Forgot Password)</h1>
        <p className="text-xs text-gray-500">
          আপনার নিবন্ধিত ইমেইল লিখুন। পাসওয়ার্ড পরিবর্তনের লিঙ্ক পাঠানো হবে।
        </p>
      </div>

      <Card className="border border-gray-200 shadow-md">
        <CardContent className="p-6 sm:p-8 space-y-5">
          {submitted ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-sm text-emerald-950">ইমেইল পাঠানো হয়েছে!</h4>
              <p className="text-xs text-emerald-800 leading-relaxed">
                পাসওয়ার্ড রিসেট করার লিংক আপনার ইমেইলে ({email}) পাঠানো হয়েছে। ইনবক্স চেক করুন।
              </p>
              <Link href="/login" className="inline-block pt-2">
                <Button variant="primary" size="sm">লগইন পেজে ফিরুন</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <Input
                label="নিবন্ধিত ইমেইল (Registered Email)"
                type="email"
                placeholder="farmer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
                {loading ? "পাঠানো হচ্ছে..." : "রিসেট লিংক পাঠান"}
              </Button>

              <div className="text-center pt-2">
                <Link href="/login" className="text-xs text-gray-500 hover:text-agro-700 font-medium">
                  ← লগইন পেজে ফিরুন
                </Link>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

