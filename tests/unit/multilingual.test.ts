import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { 
  getTranslation, 
  DEFAULT_LOCALE, 
  DICTIONARIES,
  protectChemicalTreatment,
  STATUTORY_CHEMICAL_REGISTRY,
  SupportedLocale,
  TranslationDictionary
} from "@/lib/i18n";
import { TreatmentGuide } from "@/types/crop";

describe("Phase 8: Multilingual Support & Localization", () => {
  describe("Dictionary Completeness & Core Structure", () => {
    it("should set Bengali (bn) as the default initial locale", () => {
      expect(DEFAULT_LOCALE).toBe("bn");
    });

    it("should contain dictionaries for bn, hi, and en", () => {
      expect(DICTIONARIES.bn).toBeDefined();
      expect(DICTIONARIES.hi).toBeDefined();
      expect(DICTIONARIES.en).toBeDefined();
    });

    it("should provide valid Bengali app title and navigation labels", () => {
      expect(DICTIONARIES.bn.appName).toContain("ফসল ডাক্তার");
      expect(DICTIONARIES.bn.navDiagnose).toContain("রোগ পরীক্ষা");
      expect(DICTIONARIES.bn.navMandi).toContain("মান্ডি");
      expect(DICTIONARIES.bn.navAssistant).toContain("কৃষি সাথী");
      expect(DICTIONARIES.bn.navCrops).toContain("আমার ফসল");
    });

    it("should provide valid Hindi navigation labels", () => {
      expect(DICTIONARIES.hi.appName).toContain("फसल डॉक्टर");
      expect(DICTIONARIES.hi.navDiagnose).toContain("रोग जांच");
      expect(DICTIONARIES.hi.navMandi).toContain("मंडी");
      expect(DICTIONARIES.hi.navAssistant).toContain("कृषि साथी");
      expect(DICTIONARIES.hi.navCrops).toContain("मेरी फसलें");
    });

    it("should provide valid English navigation labels", () => {
      expect(DICTIONARIES.en.appName).toBe("Fasal Doctor");
      expect(DICTIONARIES.en.navDiagnose).toBe("Diagnose");
      expect(DICTIONARIES.en.navMandi).toBe("Mandi Rates");
      expect(DICTIONARIES.en.navAssistant).toBe("Krishi Sathi");
      expect(DICTIONARIES.en.navCrops).toBe("My Crops");
    });
  });

  describe("Hierarchical Language Fallback (getTranslation)", () => {
    it("should return the exact translation in the requested language", () => {
      const bnTitle = getTranslation("bn", "scannerTitle");
      const hiTitle = getTranslation("hi", "scannerTitle");
      const enTitle = getTranslation("en", "scannerTitle");

      expect(bnTitle).toContain("ফসলের রোগ পরীক্ষা");
      expect(hiTitle).toContain("फसल रोग निदान");
      expect(enTitle).toBe("Diagnose Crop Disease & Instant Prescriptions");
    });

    it("should fallback to Bengali (bn) when requested locale is unsupported", () => {
      const result = getTranslation("fr", "navDiagnose");
      expect(result).toBe(DICTIONARIES.bn.navDiagnose);
    });

    it("should fallback to defaultText when key is not found", () => {
      // @ts-expect-error testing unknown key
      const result = getTranslation("bn", "nonExistentKey", "Default Fallback Value");
      expect(result).toBe("Default Fallback Value");
    });

    it("should fallback to key string when key is not found and no default text is provided", () => {
      // @ts-expect-error testing unknown key
      const result = getTranslation("bn", "someMissingKey");
      expect(result).toBe("someMissingKey");
    });
  });

  describe("Statutory Pesticide Safeguards (protectChemicalTreatment)", () => {
    it("should have official CIBRC registered active ingredients in registry", () => {
      expect(STATUTORY_CHEMICAL_REGISTRY.length).toBeGreaterThanOrEqual(5);

      const mancozeb = STATUTORY_CHEMICAL_REGISTRY.find(
        (c) => c.activeIngredientCanonical === "Mancozeb 75% WP"
      );
      expect(mancozeb).toBeDefined();
      expect(mancozeb?.standardCibrcDosage).toBe("2.5 g / L water");
      expect(mancozeb?.phiDays).toBe(7);
      expect(mancozeb?.bn).toContain("Mancozeb 75% WP");
    });

    it("should retain exact chemical specification and prevent hallucination in Bengali", () => {
      const originalTreatment: TreatmentGuide = {
        title: "Mancozeb 75% WP",
        dosage: "2.5 g / L water",
        instructions: "Foliar spray at 7-10 day intervals",
        waitingPeriodDays: 7,
      };

      const protectedBn = protectChemicalTreatment(originalTreatment, "bn");
      expect(protectedBn.title).toBe("ম্যানকোজেব ৭৫% ডব্লিউপি (Mancozeb 75% WP)");
      expect(protectedBn.dosage).toBe("2.5 g / L water");
      expect(protectedBn.waitingPeriodDays).toBe(7);
    });

    it("should retain exact chemical specification in Hindi", () => {
      const originalTreatment: TreatmentGuide = {
        title: "Copper Oxychloride 50% WP",
        dosage: "2.5 - 3.0 g / L water",
        instructions: "Foliar spray",
        waitingPeriodDays: 14,
      };

      const protectedHi = protectChemicalTreatment(originalTreatment, "hi");
      expect(protectedHi.title).toBe("कॉपर ऑक्सीक्लोराइड 50% डब्ल्यूपी (Copper Oxychloride 50% WP)");
      expect(protectedHi.dosage).toBe("2.5 - 3.0 g / L water");
      expect(protectedHi.waitingPeriodDays).toBe(14);
    });

    it("should preserve statutory PHI days if missing from input", () => {
      const originalTreatment: TreatmentGuide = {
        title: "Validamycin 3% L",
        dosage: "2.0 - 2.5 ml / L water",
        instructions: "Foliar spray directed at base of hill",
      };

      const protectedEn = protectChemicalTreatment(originalTreatment, "en");
      expect(protectedEn.waitingPeriodDays).toBe(15);
      expect(protectedEn.title).toBe("Validamycin 3% L");
    });

    it("should preserve unapproved / unavailable notice without fabricating chemicals", () => {
      const unavailableTreatment: TreatmentGuide = {
        title: "কোনো অনুমোদিত রাসায়নিক নেই / No Verified Chemical Treatment Available",
        dosage: "প্রযোজ্য নয় / Not Applicable",
        instructions: "শুধুমাত্র জৈব ও পরিচর্যা পদ্ধতি অনুসরণ করুন",
      };

      const result = protectChemicalTreatment(unavailableTreatment, "hi");
      expect(result.title).toContain("কোনো অনুমোদিত রাসায়নিক নেই");
      expect(result.dosage).toContain("Not Applicable");
    });
  });

  describe("Form & Error Localization", () => {
    it("should provide localized form placeholders and labels", () => {
      expect(DICTIONARIES.bn.formFullName).toBe("পূর্ণ নাম (Full Name)");
      expect(DICTIONARIES.hi.formFullName).toBe("पूरा नाम (Full Name)");
      expect(DICTIONARIES.en.formFullName).toBe("Full Name");

      expect(DICTIONARIES.bn.formPhone).toBe("ফোন নম্বর (Phone Number)");
      expect(DICTIONARIES.hi.formPhone).toBe("फोन नंबर (Phone Number)");
      expect(DICTIONARIES.en.formPhone).toBe("Phone Number");
    });

    it("should provide localized error alerts", () => {
      expect(DICTIONARIES.bn.errorInvalidImage).toContain("অবৈধ ছবি");
      expect(DICTIONARIES.hi.errorInvalidImage).toContain("अमान्य फोटो");
      expect(DICTIONARIES.en.errorInvalidImage).toContain("Invalid image");
    });

    it("should provide localized mandi freshness statuses", () => {
      expect(DICTIONARIES.bn.freshnessToday).toContain("আজকের লাইভ দর");
      expect(DICTIONARIES.hi.freshnessToday).toContain("आज का लाइव भाव");
      expect(DICTIONARIES.en.freshnessToday).toContain("Today's Live Rate");
    });
  });
});
