"use client";

import { useLanguage } from "@/lib/i18n/context";
import { SupportedLocale, TranslationDictionary } from "@/lib/i18n/types";

/**
 * Universal Translation Hook for Fasal Doctor
 * Connects directly to persistent LanguageProvider and supplies typed t() helper.
 */
export function useTranslation() {
  const { locale, setLocale, t, dictionary } = useLanguage();

  return {
    locale,
    setLocale: (newLoc: string) => setLocale(newLoc as SupportedLocale),
    t: (key: string, defaultText?: string) => t(key as keyof TranslationDictionary, defaultText),
    dictionary,
  };
}
