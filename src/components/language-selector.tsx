"use client";

import { SUPPORTED_LANGUAGES } from "@/lib/constants";
import { Globe } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

export function LanguageSelector() {
  const { locale, setLocale } = useTranslation();

  return (
    <div className="relative inline-flex items-center">
      <Globe className="w-4 h-4 text-gray-500 absolute left-2.5 pointer-events-none" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
        className="appearance-none bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-800 text-xs font-semibold rounded-xl pl-8 pr-7 py-1.5 focus:outline-none focus:ring-2 focus:ring-agro-500 cursor-pointer transition-colors"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label} ({lang.englishName})
          </option>
        ))}
      </select>
      <span className="absolute right-2 pointer-events-none text-gray-400 text-[10px]">▼</span>
    </div>
  );
}

