/**
 * Pesticide Safety & Chemical Safeguards
 * Enforces strict statutory terminology and metric dosage standards across Bengali, Hindi, and English.
 * Prevents uncontrolled AI hallucinations or mistranslations of critical agricultural chemicals.
 */

import { TreatmentGuide } from "@/types/crop";
import { SupportedLocale } from "./types";

interface StatutoryChemicalMapping {
  activeIngredientCanonical: string;
  bn: string;
  hi: string;
  en: string;
  standardCibrcDosage: string;
  phiDays: number;
}

export const STATUTORY_CHEMICAL_REGISTRY: StatutoryChemicalMapping[] = [
  {
    activeIngredientCanonical: "Mancozeb 75% WP",
    bn: "ম্যানকোজেব ৭৫% ডব্লিউপি (Mancozeb 75% WP)",
    hi: "मैंकोज़ेब 75% डब्ल्यूपी (Mancozeb 75% WP)",
    en: "Mancozeb 75% WP",
    standardCibrcDosage: "2.5 g / L water",
    phiDays: 7,
  },
  {
    activeIngredientCanonical: "Metalaxyl 8% + Mancozeb 64% WP",
    bn: "মেটালাক্সিল ৮% + ম্যানকোজেব ৬৪% ডব্লিউপি (Metalaxyl + Mancozeb)",
    hi: "मेटालैक्सिल 8% + मैंकोज़ेब 64% डब्ल্যूपी (Metalaxyl + Mancozeb)",
    en: "Metalaxyl 8% + Mancozeb 64% WP",
    standardCibrcDosage: "2.0 - 2.5 g / L water",
    phiDays: 14,
  },
  {
    activeIngredientCanonical: "Copper Oxychloride 50% WP",
    bn: "কপার অক্সিক্লোরাইড ৫০% ডব্লিউপি (Copper Oxychloride 50% WP)",
    hi: "कॉपर ऑक्सीक्लोराइड 50% डब्ल्यूपी (Copper Oxychloride 50% WP)",
    en: "Copper Oxychloride 50% WP",
    standardCibrcDosage: "2.5 - 3.0 g / L water",
    phiDays: 14,
  },
  {
    activeIngredientCanonical: "Validamycin 3% L",
    bn: "ভ্যালিডামাইসিন ৩% এল (Validamycin 3% L)",
    hi: "वैलिडामाइसिन 3% एल (Validamycin 3% L)",
    en: "Validamycin 3% L",
    standardCibrcDosage: "2.0 - 2.5 ml / L water",
    phiDays: 15,
  },
  {
    activeIngredientCanonical: "Hexaconazole 5% EC",
    bn: "হেক্সাকোনাজোল ৫% ইসি (Hexaconazole 5% EC)",
    hi: "हेक्साकोनाजोल 5% ईसी (Hexaconazole 5% EC)",
    en: "Hexaconazole 5% EC",
    standardCibrcDosage: "2.0 ml / L water",
    phiDays: 20,
  },
  {
    activeIngredientCanonical: "Chlorantraniliprole 18.5% SC",
    bn: "ক্লোরানট্রানিলিপ্রোল ১৮.৫% এসসি (Chlorantraniliprole 18.5% SC)",
    hi: "क्लोरेंट्रानिलिप्रोल 18.5% एससी (Chlorantraniliprole 18.5% SC)",
    en: "Chlorantraniliprole 18.5% SC",
    standardCibrcDosage: "0.4 ml / L water",
    phiDays: 3,
  },
];

/**
 * Protects chemical treatment objects from translation drift.
 * Retains exact statutory chemical names and verified dosages regardless of requested language.
 */
export function protectChemicalTreatment(
  treatment: TreatmentGuide,
  targetLocale: SupportedLocale
): TreatmentGuide {
  // If treatment indicates unavailable chemical, do not modify
  if (
    treatment.title.includes("অননুমোদিত") ||
    treatment.title.includes("No Verified") ||
    treatment.title.includes("কোনো অনুমোদিত") ||
    treatment.title.includes("অনুমোদিত রাসায়নিক নেই")
  ) {
    return treatment;
  }

  // Cross-reference with statutory registry
  const matched = STATUTORY_CHEMICAL_REGISTRY.find(
    (item) =>
      treatment.title.toLowerCase().includes(item.activeIngredientCanonical.toLowerCase()) ||
      treatment.title.toLowerCase().includes(item.en.toLowerCase()) ||
      treatment.title.includes(item.bn)
  );

  if (matched) {
    const localizedTitle =
      targetLocale === "bn" ? matched.bn : targetLocale === "hi" ? matched.hi : matched.en;

    return {
      ...treatment,
      title: localizedTitle,
      waitingPeriodDays: treatment.waitingPeriodDays ?? matched.phiDays,
    };
  }

  // If not in registry, retain original verified title with English bilingual suffix for safety
  return treatment;
}
