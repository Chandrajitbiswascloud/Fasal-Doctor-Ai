/**
 * Agricultural Knowledge Service for Fasal Doctor
 * Extensible knowledge repository grounded in ICAR, BCKV, UBKV, KVK, and CIBRC verified records.
 */

import { DiseaseKnowledgeEntry, SourceMetadata, CulturalControl } from "@/types/knowledge";
import { INITIAL_KNOWLEDGE_ENTRIES } from "@/lib/knowledge/bckv-icar-database";
import { DiagnosisResult, TreatmentGuide } from "@/types/crop";

export interface EvidenceBasedTreatmentResult {
  isGrounded: boolean;
  message?: string;
  entry?: DiseaseKnowledgeEntry;
  organicTreatments: TreatmentGuide[];
  chemicalTreatments: TreatmentGuide[];
  verifiedChemicalAvailable: boolean;
  unavailableNotice?: string;
  culturalControls: CulturalControl[];
  preventivePractices: string[];
  safetyPrecautions: string[];
  sourceMetadata: SourceMetadata | null;
}

class AgriculturalKnowledgeService {
  private registry: Map<string, DiseaseKnowledgeEntry> = new Map();

  constructor() {
    // Populate with verified initial dataset
    for (const entry of INITIAL_KNOWLEDGE_ENTRIES) {
      this.registry.set(entry.id, entry);
    }
  }

  /**
   * Registers a new disease entry into the knowledge database.
   * Enables system extensibility for new crops, districts, and emerging diseases.
   */
  public registerDiseaseKnowledge(entry: DiseaseKnowledgeEntry): void {
    if (!entry.id || !entry.cropNameEn || !entry.diseaseNameEn) {
      throw new Error("Invalid disease knowledge entry: id, cropNameEn, and diseaseNameEn are required.");
    }
    this.registry.set(entry.id, entry);
  }

  /**
   * Retrieves all registered disease knowledge entries.
   */
  public listAllDiseases(cropId?: string): DiseaseKnowledgeEntry[] {
    const all = Array.from(this.registry.values());
    if (!cropId) return all;
    return all.filter((e) => e.cropId.toLowerCase() === cropId.toLowerCase());
  }

  /**
   * Searches and retrieves a verified disease knowledge entry matching crop and disease terms.
   * Supports Bengali names, English names, and scientific botanical/pathological names.
   */
  public lookupDiseaseKnowledge(
    cropQuery: string,
    diseaseQuery: string
  ): DiseaseKnowledgeEntry | null {
    if (!cropQuery || !diseaseQuery) return null;

    const normalizedCrop = cropQuery.toLowerCase().trim();
    const normalizedDisease = diseaseQuery.toLowerCase().trim();

    for (const entry of this.registry.values()) {
      const cropMatch =
        normalizedCrop.includes(entry.cropId.toLowerCase()) ||
        normalizedCrop.includes(entry.cropNameEn.toLowerCase()) ||
        normalizedCrop.includes(entry.cropNameBn.toLowerCase()) ||
        (entry.cropScientificName && normalizedCrop.includes(entry.cropScientificName.toLowerCase()));

      if (!cropMatch) continue;

      // Extract core disease tokens
      const diseaseTokens = normalizedDisease
        .replace(/[()]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length > 2);

      const diseaseMatch =
        normalizedDisease.includes(entry.diseaseNameEn.toLowerCase()) ||
        normalizedDisease.includes(entry.diseaseNameBn.toLowerCase()) ||
        normalizedDisease.includes(entry.pathogenScientificName.toLowerCase()) ||
        diseaseTokens.some(
          (token) =>
            entry.diseaseNameEn.toLowerCase().includes(token) ||
            entry.diseaseNameBn.toLowerCase().includes(token) ||
            entry.pathogenScientificName.toLowerCase().includes(token)
        );

      if (diseaseMatch) {
        return entry;
      }
    }

    return null;
  }

  /**
   * Returns evidence-based treatment guidance formatted for UI presentation.
   */
  public getEvidenceBasedTreatment(
    cropQuery: string,
    diseaseQuery: string,
    preferredLanguage: "bn" | "hi" | "en" = "bn"
  ): EvidenceBasedTreatmentResult {
    const entry = this.lookupDiseaseKnowledge(cropQuery, diseaseQuery);
    if (!entry) {
      return {
        isGrounded: false,
        message:
          preferredLanguage === "bn"
            ? "এই নির্দিষ্ট ফসলের রোগের জন্য কোনো সরকারি বা বিসিকেভি যাচাইকৃত ডাটাবেস এন্ট্রি পাওয়া যায়নি।"
            : "No verified ICAR/BCKV database entry found for this specific disease.",
        organicTreatments: [],
        chemicalTreatments: [],
        verifiedChemicalAvailable: false,
        culturalControls: [],
        preventivePractices: [],
        safetyPrecautions: [],
        sourceMetadata: null,
      };
    }

    const organicTreatments: TreatmentGuide[] = entry.biologicalControls.map((bio) => ({
      title: preferredLanguage === "en" ? bio.nameEn : bio.nameBn,
      instructions: bio.applicationMethod,
      dosage: bio.dosage,
      safety: bio.safety,
      waitingPeriodDays: bio.waitingPeriodDays,
    }));

    const chemicalTreatments: TreatmentGuide[] =
      entry.verifiedChemicalAvailable && entry.verifiedChemicalTreatments.length > 0
        ? entry.verifiedChemicalTreatments.map((chem) => ({
            title: `${chem.activeIngredient} (${chem.tradeNameExamples.slice(0, 2).join(", ")})`,
            instructions: chem.sprayInstructions,
            dosage: `${chem.dosagePerLiter} (${chem.dosagePerBigha})`,
            safety: chem.safetyPrecautions.join(". "),
            waitingPeriodDays: chem.waitingPeriodDays,
          }))
        : [
            {
              title: "অননুমোদিত রাসায়নিক (No Verified Chemical Available)",
              instructions:
                entry.unavailableNotice ||
                "এই রোগের ক্ষেত্রে কোনো অনুমোদিত রাসায়নিক চিকিৎসা নেই। শুধুমাত্র জৈব ও মাঠ ব্যবস্থাপনা অনুসরণ করুন।",
              dosage: "কোনো রাসায়নিক স্প্রে করবেন না",
              safety: "অননুমোদিত রাসায়নিক প্রয়োগ কঠোরভাবে নিষিদ্ধ।",
              waitingPeriodDays: 0,
            },
          ];

    return {
      isGrounded: true,
      entry,
      organicTreatments,
      chemicalTreatments,
      verifiedChemicalAvailable: entry.verifiedChemicalAvailable,
      unavailableNotice: entry.unavailableNotice,
      culturalControls: entry.culturalControls,
      preventivePractices:
        preferredLanguage === "en" ? entry.preventivePracticesEn : entry.preventivePracticesBn,
      safetyPrecautions:
        preferredLanguage === "en" ? entry.safetyPrecautionsEn : entry.safetyPrecautionsBn,
      sourceMetadata: entry.sourceMetadata,
    };
  }

  /**
   * Grounds and cross-validates an AI-generated diagnosis result against official ICAR/BCKV records.
   * If a verified record matches, aligns chemical dosages, adds cultural management, and attaches source metadata.
   */
  public groundDiagnosisWithKnowledge(diagnosis: DiagnosisResult): DiagnosisResult {
    const entry = this.lookupDiseaseKnowledge(
      diagnosis.crop.name,
      diagnosis.condition.diseaseName
    );

    if (!entry) {
      return {
        ...diagnosis,
        groundedInOfficialSources: false,
      };
    }

    // Replace chemical treatments with verified standard dosages if chemical treatment is available
    let chemicalTreatments = diagnosis.treatments.chemical;
    if (entry.verifiedChemicalAvailable && entry.verifiedChemicalTreatments.length > 0) {
      chemicalTreatments = entry.verifiedChemicalTreatments.map((chem) => ({
        title: `${chem.activeIngredient} (${chem.tradeNameExamples.slice(0, 2).join(", ")})`,
        instructions: chem.sprayInstructions,
        dosage: `${chem.dosagePerLiter} (${chem.dosagePerBigha})`,
        safety: chem.safetyPrecautions.join(". "),
        waitingPeriodDays: chem.waitingPeriodDays,
      }));
    } else if (!entry.verifiedChemicalAvailable) {
      chemicalTreatments = [
        {
          title: "অননুমোদিত রাসায়নিক (No Verified Chemical Available)",
          instructions:
            entry.unavailableNotice ||
            "এই রোগের ক্ষেত্রে কোনো অনুমোদিত রাসায়নিক চিকিৎসা নেই। শুধুমাত্র জৈব ও মাঠ ব্যবস্থাপনা অনুসরণ করুন।",
          dosage: "কোনো রাসায়নিক স্প্রে করবেন না",
          safety: "অননুমোদিত রাসায়নিক প্রয়োগ ফসলের ক্ষতি করতে পারে।",
          waitingPeriodDays: 0,
        },
      ];
    }

    // Merge preventive practices
    const preventive = Array.from(
      new Set([...entry.preventivePracticesBn, ...diagnosis.treatments.preventive])
    );

    // Merge safety precautions
    const safetyInformation = Array.from(
      new Set([...(diagnosis.safetyInformation || []), ...entry.safetyPrecautionsBn])
    );

    return {
      ...diagnosis,
      crop: {
        ...diagnosis.crop,
        scientificName: diagnosis.crop.scientificName || entry.cropScientificName,
      },
      condition: {
        ...diagnosis.condition,
        scientificName: diagnosis.condition.scientificName || entry.pathogenScientificName,
        pathogenType: entry.pathogenType,
      },
      treatments: {
        ...diagnosis.treatments,
        chemical: chemicalTreatments,
        preventive,
      },
      safetyInformation,
      sourceCitation: `${entry.sourceMetadata.institution} (${entry.sourceMetadata.documentTitle}, ${entry.sourceMetadata.publicationYear})`,
      groundedInOfficialSources: true,
      disclaimer: `${diagnosis.disclaimer} [যাচাইকৃত তথ্যসূত্র: ${entry.sourceMetadata.institution} - ${entry.sourceMetadata.documentTitle}]`,
    };
  }
}

// Export singleton instance
export const knowledgeService = new AgriculturalKnowledgeService();
