import { SupportedLocale, TranslationDictionary } from "./types";
import { bnDictionary } from "./dictionaries/bn";
import { hiDictionary } from "./dictionaries/hi";
import { enDictionary } from "./dictionaries/en";

export * from "./types";
export * from "./pesticide-safeguards";

export const DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  bn: bnDictionary,
  hi: hiDictionary,
  en: enDictionary,
};

export const DEFAULT_LOCALE: SupportedLocale = "bn";

/**
 * Retrieves a translated string with graceful fallback:
 * requestedLocale -> en (if en requested) -> bn (Bengali default) -> defaultText -> key
 */
export function getTranslation(
  locale: string,
  key: keyof TranslationDictionary,
  defaultText?: string
): string {
  const safeLocale = (locale in DICTIONARIES ? locale : DEFAULT_LOCALE) as SupportedLocale;
  const dict = DICTIONARIES[safeLocale];

  if (dict && dict[key] !== undefined) {
    const val = dict[key];
    if (typeof val === "string") return val;
    if (Array.isArray(val)) return val.join(", ");
  }

  // If user is in English mode, fall back to English dictionary first
  if (safeLocale === "en") {
    const enVal = DICTIONARIES.en[key];
    if (enVal !== undefined) {
      if (typeof enVal === "string") return enVal;
      if (Array.isArray(enVal)) return enVal.join(", ");
    }
  }

  // Fallback to Bengali
  const bnVal = DICTIONARIES.bn[key];
  if (bnVal !== undefined) {
    if (typeof bnVal === "string") return bnVal;
    if (Array.isArray(bnVal)) return bnVal.join(", ");
  }

  // Fallback to English
  const enVal = DICTIONARIES.en[key];
  if (enVal !== undefined) {
    if (typeof enVal === "string") return enVal;
    if (Array.isArray(enVal)) return enVal.join(", ");
  }

  return defaultText || String(key);
}
