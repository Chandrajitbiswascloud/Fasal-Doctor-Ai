"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "./ui/button";

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // If already running standalone (installed PWA), do not display
    if (typeof window !== "undefined") {
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true;
      if (isStandalone) return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Check if dismissed previously in current session
      const dismissed = sessionStorage.getItem("fasal_install_dismissed");
      if (!dismissed) {
        setIsVisible(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      sessionStorage.setItem("fasal_install_dismissed", "true");
    } catch {}
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 bg-white border border-agro-300 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-agro-600 text-white flex items-center justify-center text-xl shrink-0">
          🌾
        </div>
        <div>
          <h4 className="text-xs font-bold text-gray-900">ফসল ডাক্তার অ্যাপ ইনস্টল করুন</h4>
          <p className="text-[11px] text-gray-500">হোম স্ক্রিনে রাখুন দ্রুত রোগ পরীক্ষার জন্য</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Button variant="primary" size="sm" onClick={handleInstall} className="text-xs px-2.5 py-1 h-8">
          <Download className="w-3.5 h-3.5 mr-1" />
          <span>ইনস্টল</span>
        </Button>
        <button
          onClick={handleDismiss}
          className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg"
          title="বাতিল করুন"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

