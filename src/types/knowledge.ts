/**
 * Agricultural Knowledge System Types for Fasal Doctor
 * Grounded in ICAR, BCKV, UBKV, KVK, and CIBRC Official Recommendations.
 */

export type AgroClimaticZone =
  | "gangetic_new_alluvial" // Hooghly, Nadia, North 24 Parganas, Burdwan
  | "old_alluvial"          // Murshidabad, Birbhum, Malda, Dakshin Dinajpur
  | "coastal_saline"       // South 24 Parganas, Purba Medinipur
  | "terai_teesta"         // Jalpaiguri, Alipurduar, Cooch Behar, Siliguri
  | "red_laterite";        // Bankura, Purulia, Paschim Medinipur, Jhargram

export interface SourceMetadata {
  institution: "ICAR" | "BCKV" | "UBKV" | "CIBRC" | "KVK" | "Dept of Agriculture, Govt of WB";
  documentTitle: string;
  publicationYear: number;
  sectionReference?: string;
  verifiedByExpert: boolean;
  officialUrl?: string;
}

export interface BiologicalControl {
  nameBn: string;
  nameEn: string;
  type: "microbial" | "botanical" | "biochemical";
  activeAgent: string; // e.g. "Trichoderma viride 1% WP" or "Azadirachtin 10000 ppm"
  dosage: string;      // e.g. "5 g / liter of water"
  bighaDosage?: string;// e.g. "325 g / 65 liters water per Bigha"
  applicationMethod: string;
  safety: string;
  waitingPeriodDays: number;
}

export interface ChemicalTreatment {
  tradeNameExamples: string[]; // e.g. ["Dithane M-45", "Indofil M-45"]
  activeIngredient: string;    // e.g. "Mancozeb 75% WP"
  cibrcApproved: boolean;      // Verified under Insecticides Act, 1968
  dosagePerLiter: string;      // e.g. "2.0 - 2.5 g / liter water"
  dosagePerBigha: string;      // e.g. "130 - 160 g / 65 liters water"
  waitingPeriodDays: number;   // Pre-Harvest Interval (PHI) in days
  maxSpraysPerSeason: number;
  sprayInstructions: string;
  resistanceManagementNote?: string;
  safetyPrecautions: string[];
}

export interface CulturalControl {
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  timing: "pre-sowing" | "vegetative" | "flowering" | "post-harvest" | "all-stages";
}

export interface DiseaseKnowledgeEntry {
  id: string;
  cropId: string;
  cropNameBn: string;
  cropNameEn: string;
  cropScientificName: string;
  susceptibleVarieties: string[]; // e.g. ["Kufri Jyoti", "Kufri Pokhraj"]
  tolerantVarieties: string[];    // e.g. ["Kufri Himalini", "Kufri Girdhari"]
  diseaseNameBn: string;
  diseaseNameEn: string;
  pathogenScientificName: string;
  pathogenType: "fungal" | "bacterial" | "viral" | "pest" | "deficiency" | "healthy";
  primaryZones: AgroClimaticZone[];
  symptomsBn: string[];
  symptomsEn: string[];
  etiologyAndSpreadBn: string[];
  etiologyAndSpreadEn: string[];
  culturalControls: CulturalControl[];
  biologicalControls: BiologicalControl[];
  verifiedChemicalTreatments: ChemicalTreatment[];
  preventivePracticesBn: string[];
  preventivePracticesEn: string[];
  safetyPrecautionsBn: string[];
  safetyPrecautionsEn: string[];
  sourceMetadata: SourceMetadata;
  verifiedChemicalAvailable: boolean;
  unavailableNotice?: string;
}

