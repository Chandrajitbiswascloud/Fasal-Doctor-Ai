"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { updatePassword } from "@/lib/supabase/auth";
import { useToast } from "@/components/ui/toast";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("পাসওয়ার্ড দুটি মিলছে না।");
      return;
    }

    setLoading(true);

    try {
      const { error } = await updatePassword(password);
      if (error) {
        setErrorMsg(error.message);
        return;
      }

      toast({
        title: "পাসওয়ার্ড পরিবর্তিত হয়েছে!",
        description: "নতুন পাসওয়ার্ড দিয়ে লগইন করুন।",
        type: "success",
      });
      router.push("/login");
    } catch {
      setErrorMsg("ত্রুটি হয়েছে। লিংকটি মেয়াদোত্তীর্ণ হতে পারে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-agro-600 text-white flex items-center justify-center mx-auto text-2xl shadow-sm">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-black text-gray-900">নতুন পাসওয়ার্ড সেট করুন</h1>
        <p className="text-xs text-gray-500">আপনার অ্যাকাউন্টের জন্য নতুন পাসওয়ার্ড লিখুন</p>
      </div>

      <Card className="border border-gray-200 shadow-md">
        <CardContent className="p-6 sm:p-8 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleReset} className="space-y-4">
            <Input
              label="নতুন পাসওয়ার্ড (New Password)"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Input
              label="পাসওয়ার্ড নিশ্চিত করুন (Confirm Password)"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
              {loading ? "সংরক্ষণ হচ্ছে..." : "পাসওয়ার্ড আপডেট করুন"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

