"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Stethoscope, Store, MessageSquareQuote, LayoutDashboard, User } from "lucide-react";
import { cn } from "@/utils/cn";
import { useTranslation } from "@/hooks/use-translation";

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const items = [
    { href: "/", label: t("appName"), icon: Home },
    { href: "/dashboard", label: t("navDashboard"), icon: LayoutDashboard },
    { href: "/diagnose", label: t("navDiagnose"), icon: Stethoscope, isHighlight: true },
    { href: "/mandi", label: t("navMandi"), icon: Store },
    { href: "/assistant", label: t("navAssistant"), icon: MessageSquareQuote },
    { href: "/profile", label: t("navProfile"), icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 z-40 w-full h-16 bg-white/95 backdrop-blur-md border-t border-gray-200 md:hidden px-2">
      <div className="grid h-full grid-cols-6 max-w-lg mx-auto items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          if (item.isHighlight) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-5 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-agro-600 group-hover:bg-agro-700 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[9px] font-bold text-agro-800 mt-1">{t("btnDiagnose")}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-1 transition-colors",
                isActive ? "text-agro-700 font-bold" : "text-gray-500 hover:text-gray-900"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-agro-600" : "text-gray-400")} />
              <span className="text-[10px] mt-0.5 truncate max-w-[50px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

