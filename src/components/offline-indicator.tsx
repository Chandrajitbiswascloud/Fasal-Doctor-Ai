"use client";

import { useEffect, useState } from "react";
import { WifiOff, Wifi, AlertTriangle } from "lucide-react";

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(false);
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOffline(!navigator.onLine);

    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      const timer = setTimeout(() => setJustReconnected(false), 3500);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOffline(true);
      setJustReconnected(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Register Service Worker in production/supporting browsers
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js")
        .catch(() => {
          // Silently skip if service worker registration is unavailable
        });
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (justReconnected) {
    return (
      <div className="bg-emerald-600 text-white text-xs font-semibold py-1.5 px-4 text-center flex items-center justify-center gap-2 shadow-sm animate-in fade-in duration-300">
        <Wifi className="w-3.5 h-3.5" />
        <span>ইন্টারনেট পুনঃসংযোগ সফল হয়েছে। লাইভ সুবিধা সক্রিয়।</span>
      </div>
    );
  }

  if (!isOffline) return null;

  return (
    <div className="bg-amber-600 text-white text-xs font-semibold py-1.5 px-4 text-center flex items-center justify-center gap-2 shadow-sm">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        অফলাইন মোড: লাইভ এআই রোগ নির্ণয় ও মান্ডি বাজার দরের জন্য ইন্টারনেট সংযোগ প্রয়োজন।
      </span>
    </div>
  );
}

