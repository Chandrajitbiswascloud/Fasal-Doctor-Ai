"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LanguageSelector } from "./language-selector";
import { useTranslation } from "@/hooks/use-translation";
import { 
  Stethoscope, 
  CloudSun, 
  History, 
  Sprout, 
  Store, 
  LayoutDashboard, 
  MessageSquareQuote,
  User as UserIcon,
  Settings,
  LogIn,
  LogOut
} from "lucide-react";
import { getCurrentUser, signOut } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/client";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale } = useTranslation();
  const isDarkHero = pathname === "/";
  const [user, setUser] = useState<{ id: string; email?: string; user_metadata?: { full_name?: string } } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check initial user
    getCurrentUser().then((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Listen to auth state changes
    try {
      const supabase = createClient();
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });
      return () => {
        subscription.unsubscribe();
      };
    } catch {
      // In local mock or unconfigured mode, silent fallback
    }
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    router.push("/login");
  };

  const navLinks = [
    { href: "/dashboard", label: t("navDashboard"), icon: LayoutDashboard },
    { href: "/diagnose", label: t("navDiagnose"), icon: Stethoscope },
    { href: "/mandi", label: t("navMandi"), icon: Store },
    { href: "/my-crops", label: t("navCrops"), icon: Sprout },
    { href: "/assistant", label: t("navAssistant"), icon: MessageSquareQuote },
    { href: "/weather", label: t("navWeather"), icon: CloudSun },
    { href: "/history", label: t("navHistory"), icon: History },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b backdrop-blur-md transition-colors ${
        isDarkHero
          ? "border-white/10 bg-black/80 text-white"
          : "border-gray-200 bg-white/95 text-gray-900"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${isDarkHero ? "bg-white text-black" : "bg-agro-600 text-white"}`}>
            <span className="text-2xl">🌾</span>
          </div>
          <div>
            <div className={`font-extrabold text-lg sm:text-xl tracking-tight flex items-center gap-1.5 ${isDarkHero ? "text-white" : "text-gray-900"}`}>
              <span>{t("appName")}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isDarkHero ? "bg-white/15 text-white" : "bg-agro-100 text-agro-800"}`}>
                {locale === "en" ? "Plant Clinic" : locale === "hi" ? "पौध निदान" : "ফসল ক্লিনিক"}
              </span>
            </div>
            <p className={`text-[10px] font-medium ${isDarkHero ? "text-neutral-400" : "text-gray-500"}`}>{t("appSubtitle")}</p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isDarkHero
                    ? isActive
                      ? "bg-white/15 text-white font-bold"
                      : "text-neutral-300 hover:text-white hover:bg-white/10"
                    : isActive
                    ? "bg-agro-50 text-agro-700 font-bold"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <Icon className={`w-4 h-4 ${isDarkHero ? "text-white" : "text-agro-600"}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Status & Language Selector */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector />

          {loading ? (
            <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-agro-700 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200 transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-agro-600" />
                <span className="hidden sm:inline">
                  {user.user_metadata?.full_name || user.email?.split("@")[0] || t("verifiedFarmerBadge")}
                </span>
              </Link>
              <button
                onClick={handleSignOut}
                className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-gray-50 transition-colors"
                title={t("navLogout")}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1 text-xs font-bold text-agro-700 hover:text-agro-800 bg-agro-50 hover:bg-agro-100 px-3 py-2 rounded-xl border border-agro-200 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t("navLogin")}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
