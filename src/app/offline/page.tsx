"use client";

import Link from "next/link";
import { WifiOff, RefreshCw, History, Home, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 text-center space-y-6">
      <div className="w-20 h-20 bg-amber-50 text-amber-700 rounded-3xl flex items-center justify-center mx-auto border border-amber-200 shadow-sm">
        <WifiOff className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>অফলাইন মোড (Offline Mode)</span>
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          ইন্টারনেট সংযোগ বিচ্ছিন্ন রয়েছে
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          আপনার ডিভাইসটি বর্তমানে ইন্টারনেটের সাথে যুক্ত নেই।
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-gray-200 text-left space-y-2 shadow-xs text-xs">
        <h4 className="font-bold text-gray-900 flex items-center gap-1.5">
          <span>ℹ️ অফলাইন ব্যবহারের তথ্য:</span>
        </h4>
        <ul className="space-y-1.5 text-gray-600 list-disc list-inside">
          <li>
            <strong>লাইভ এআই রোগ নির্ণয়</strong> এবং <strong>লাইভ মান্ডি দর</strong> ব্যবহারের জন্য সক্রিয় ইন্টারনেট সংযোগ প্রয়োজন।
          </li>
          <li>
            আপনার ক্যামেরা দিয়ে ছবি তুলে রেখে পরবর্তীতে ইন্টারনেট সংযোগ এলে পরীক্ষা করতে পারবেন।
          </li>
          <li>
            আপনার পূর্বে সংরক্ষিত প্রেসক্রিপশন এবং ফসলের তালিকা ডিভাইসে সংরক্ষিত রয়েছে।
          </li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Button variant="primary" onClick={handleReload} className="w-full sm:w-auto">
          <RefreshCw className="w-4 h-4 mr-1.5" />
          <span>পুনরায় চেষ্টা করুন</span>
        </Button>

        <Link href="/history" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full">
            <History className="w-4 h-4 mr-1.5" />
            <span>সংরক্ষিত ইতিহাস দেখুন</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}

