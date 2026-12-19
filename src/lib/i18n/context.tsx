"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { SupportedLocale, TranslationDictionary } from "./types";
import { DICTIONARIES, DEFAULT_LOCALE, getTranslation } from "./index";

interface LanguageContextType {
  locale: SupportedLocale;
  setLocale: (newLocale: SupportedLocale) => void;
  t: (key: keyof TranslationDictionary, defaultText?: string) => string;
  dictionary: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "fasal_doctor_locale";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<SupportedLocale>(DEFAULT_LOCALE);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize from localStorage or cookie
  useEffect(() => {
    try {
      let savedLocale: string | null = null;
      if (typeof window !== "undefined") {
        savedLocale = localStorage.getItem(STORAGE_KEY);
        if (!savedLocale) {
          // Check cookie
          const cookieMatch = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]*)/);
          if (cookieMatch) {
            savedLocale = cookieMatch[1];
          }
        }
      }

      if (savedLocale && (savedLocale === "bn" || savedLocale === "hi" || savedLocale === "en")) {
        setLocaleState(savedLocale as SupportedLocale);
        document.documentElement.lang = savedLocale;
      } else {
        document.documentElement.lang = DEFAULT_LOCALE;
      }
    } catch {
      // In SSR or restricted storage environments, fallback safely
    } finally {
      setIsInitialized(true);
    }
  }, []);

  const setLocale = (newLocale: SupportedLocale) => {
    setLocaleState(newLocale);
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, newLocale);
        document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
        document.documentElement.lang = newLocale;
      }
    } catch {
      // Storage set error fallback
    }
  };

  const t = (key: keyof TranslationDictionary, defaultText?: string): string => {
    return getTranslation(locale, key, defaultText);
  };

  const dictionary = DICTIONARIES[locale] || DICTIONARIES[DEFAULT_LOCALE];

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, dictionary }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    // Graceful fallback for components rendered outside provider in tests
    return {
      locale: DEFAULT_LOCALE,
      setLocale: () => {},
      t: (key: keyof TranslationDictionary, defaultText?: string) =>
        getTranslation(DEFAULT_LOCALE, key, defaultText),
      dictionary: DICTIONARIES[DEFAULT_LOCALE],
    };
  }
  return context;
}

