import { describe, it, expect } from "vitest";
import { knowledgeService } from "@/services/knowledge";
import { DiseaseKnowledgeEntry } from "@/types/knowledge";
import { DiagnosisResult } from "@/types/crop";

describe("Phase 6: Evidence-Based Agricultural Knowledge Service", () => {
  describe("Disease Knowledge Lookup & Multilingual Resolution", () => {
    it("looks up Potato Late Blight by Bengali crop and disease name", () => {
      const entry = knowledgeService.lookupDiseaseKnowledge("আলু", "নাবি ধসা");
      expect(entry).toBeDefined();
      expect(entry?.id).toBe("kb-potato-late-blight");
      expect(entry?.cropScientificName).toBe("Solanum tuberosum");
      expect(entry?.pathogenScientificName).toBe("Phytophthora infestans");
    });

    it("looks up Paddy Bacterial Leaf Blight by English and scientific tokens", () => {
      const entry = knowledgeService.lookupDiseaseKnowledge("Paddy", "Bacterial Leaf Blight");
      expect(entry).toBeDefined();
      expect(entry?.id).toBe("kb-paddy-bacterial-blight");
      expect(entry?.pathogenType).toBe("bacterial");
    });

    it("looks up Jute Stem Rot by botanical name", () => {
      const entry = knowledgeService.lookupDiseaseKnowledge("Corchorus olitorius", "Stem Rot");
      expect(entry).toBeDefined();
      expect(entry?.id).toBe("kb-jute-stem-rot");
    });

    it("returns null for unknown crop or disease query", () => {
      const entry = knowledgeService.lookupDiseaseKnowledge("DragonFruit", "AlienFungus");
      expect(entry).toBeNull();
    });
  });

  describe("Verified Agricultural Treatments & CIBRC Grounding", () => {
    it("provides verified chemical recommendations with CIBRC approval and pre-harvest intervals", () => {
      const treatment = knowledgeService.getEvidenceBasedTreatment("Potato", "Late Blight", "bn");
      expect(treatment.isGrounded).toBe(true);
      expect(treatment.verifiedChemicalAvailable).toBe(true);
      expect(treatment.chemicalTreatments).toBeDefined();
      expect(treatment.chemicalTreatments.length).toBeGreaterThan(0);

      // Check first verified chemical fungicide (e.g. Metalaxyl + Mancozeb)
      const primaryChemical = treatment.chemicalTreatments[0];
      expect(primaryChemical.dosage).toContain("গ্রাম");
      expect(typeof primaryChemical.waitingPeriodDays).toBe("number");
      expect(primaryChemical.waitingPeriodDays).toBeGreaterThan(0);
      expect(primaryChemical.safety).toBeDefined();
    });

    it("includes official BCKV/ICAR source metadata in verified entries", () => {
      const treatment = knowledgeService.getEvidenceBasedTreatment("ধান", "খোল পোড়া", "bn");
      expect(treatment.isGrounded).toBe(true);
      expect(treatment.sourceMetadata).toBeDefined();
      expect(["BCKV", "ICAR"]).toContain(treatment.sourceMetadata?.institution);
      expect(treatment.sourceMetadata?.documentTitle).toBeDefined();
    });
  });

  describe("Unavailable Chemical Treatment Safety Boundary", () => {
    it("explicitly states when verified chemical treatment is unavailable (Papaya Ringspot Virus)", () => {
      const treatment = knowledgeService.getEvidenceBasedTreatment("Papaya", "Ringspot Virus", "bn");
      expect(treatment.isGrounded).toBe(true);
      expect(treatment.verifiedChemicalAvailable).toBe(false);
      expect(treatment.unavailableNotice).toBeDefined();
      expect(treatment.unavailableNotice).toContain("কোনো অনুমোদিত রাসায়নিক চিকিৎসা নেই");
      expect(treatment.chemicalTreatments.length).toBeGreaterThan(0);
      expect(treatment.chemicalTreatments[0].title).toContain("অননুমোদিত রাসায়নিক");
      expect(treatment.chemicalTreatments[0].dosage).toContain("কোনো রাসায়নিক স্প্রে করবেন না");
    });
  });

  describe("System Extensibility (Registering New Crops & Diseases)", () => {
    it("allows registering and retrieving a new disease entry dynamically", () => {
      const newDiseaseEntry: DiseaseKnowledgeEntry = {
        id: "kb-mustard-white-rust",
        cropId: "mustard",
        cropNameBn: "সরিষা",
        cropNameEn: "Mustard",
        cropScientificName: "Brassica juncea",
        susceptibleVarieties: ["বিনয়", "সুফলা"],
        tolerantVarieties: [],
        diseaseNameBn: "সরিষার সাদা মরচে রোগ (White Rust)",
        diseaseNameEn: "Mustard White Rust",
        pathogenScientificName: "Albugo candida",
        pathogenType: "fungal",
        primaryZones: ["gangetic_new_alluvial", "old_alluvial"],
        symptomsBn: ["পাতার নিচের দিকে চকচকে সাদা ফোস্কার মতো দাগ।"],
        symptomsEn: ["Prominent white pustules on the lower leaf surface."],
        etiologyAndSpreadBn: ["ঠান্ডা আর্দ্র আবহাওয়ায় Albugo ছত্রাক দ্রুত বিস্তার লাভ করে।"],
        etiologyAndSpreadEn: ["Favored by persistent dew and cool humid temperatures."],
        culturalControls: [
          {
            titleBn: "আগাম বপন",
            titleEn: "Early Sowing",
            descriptionBn: "অক্টোবরের দ্বিতীয় বা তৃতীয় সপ্তাহে সরিষা বপন করলে সাদা মরচে আক্রমণ কম হয়।",
            descriptionEn: "Sow by mid-October to escape severe white rust incidence.",
            timing: "pre-sowing",
          },
        ],
        biologicalControls: [
          {
            nameBn: "ট্রাইকোডার্মা ভিরিডি বীজ শোধন",
            nameEn: "Trichoderma viride Seed Treatment",
            type: "microbial",
            activeAgent: "Trichoderma viride 1% WP",
            dosage: "১০ গ্রাম প্রতি কেজি বীজ",
            applicationMethod: "বপনের পূর্বে বীজ শোধন করুন।",
            safety: "সম্পূর্ণ পরিবেশবান্ধব।",
            waitingPeriodDays: 0,
          },
        ],
        verifiedChemicalTreatments: [
          {
            tradeNameExamples: ["Ridomil MZ", "Krulaxyl"],
            activeIngredient: "মেটালাক্সিল ৮% + ম্যানকোজেব ৬৪% ডব্লিউপি",
            cibrcApproved: true,
            dosagePerLiter: "২.০ গ্রাম প্রতি লিটার জল",
            dosagePerBigha: "১৩০ গ্রাম প্রতি বিঘা",
            waitingPeriodDays: 21,
            maxSpraysPerSeason: 2,
            sprayInstructions: "সাদা ফোস্কা লক্ষ্য করামাত্র স্প্রে করুন।",
            safetyPrecautions: ["মাস্ক পরিধান করুন।"],
          },
        ],
        preventivePracticesBn: ["রোগমুক্ত সার্টিফাইড বীজ ব্যবহার করুন।"],
        preventivePracticesEn: ["Use certified disease-free mustard seeds."],
        safetyPrecautionsBn: ["বাতাসের অনুকূলে স্প্রে করুন।"],
        safetyPrecautionsEn: ["Always spray along wind direction."],
        sourceMetadata: {
          institution: "BCKV",
          documentTitle: "BCKV তৈলবীজ চাষ নির্দেশিকা",
          publicationYear: 2024,
          verifiedByExpert: true,
        },
        verifiedChemicalAvailable: true,
      };

      knowledgeService.registerDiseaseKnowledge(newDiseaseEntry);

      const retrieved = knowledgeService.lookupDiseaseKnowledge("সরিষা", "সাদা মরচে");
      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe("kb-mustard-white-rust");
      expect(retrieved?.pathogenScientificName).toBe("Albugo candida");
    });
  });

  describe("Diagnosis Grounding Integration", () => {
    it("grounds unverified AI diagnosis with authentic BCKV source citation and verified dosages", () => {
      const rawAiDiagnosis: DiagnosisResult = {
        crop: {
          name: "Potato",
        },
        condition: {
          isHealthy: false,
          diseaseName: "Late Blight",
          pathogenType: "fungal",
          severity: "high",
          confidence: 88,
        },
        symptoms: ["Brown leaf spot"],
        causes: ["Wet weather"],
        treatments: {
          organic: [],
          chemical: [
            {
              title: "Generic Fungicide",
              instructions: "Spray on leaves",
              dosage: "Some amount",
            },
          ],
          preventive: [],
        },
        disclaimer: "AI prediction.",
        scannedAt: new Date().toISOString(),
      };

      const grounded = knowledgeService.groundDiagnosisWithKnowledge(rawAiDiagnosis);
      expect(grounded.groundedInOfficialSources).toBe(true);
      expect(grounded.sourceCitation).toBeDefined();
      expect(grounded.sourceCitation).toContain("BCKV");
      expect(grounded.treatments.chemical[0].dosage).toContain("গ্রাম");
      expect(grounded.crop.scientificName).toBe("Solanum tuberosum");
      expect(grounded.condition.scientificName).toBe("Phytophthora infestans");
    });
  });
});
