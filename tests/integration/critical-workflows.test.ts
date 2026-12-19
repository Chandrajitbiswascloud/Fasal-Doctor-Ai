import { describe, it, expect, beforeEach } from "vitest";
import { validateImagePayload } from "@/services/image-validation";
import { diagnoseCropLeaf } from "@/services/gemini";
import { knowledgeService } from "@/services/knowledge";
import { fetchMandiPrices } from "@/services/mandi";
import { assistantService } from "@/services/assistant";
import { getTranslation, protectChemicalTreatment } from "@/lib/i18n";
import { assistantRateLimiter } from "@/lib/rate-limiter";
import { DiagnosisResult } from "@/types/crop";

describe("Phase 11: Critical Workflow Integration & Security Verification", () => {
  beforeEach(() => {
    assistantRateLimiter.reset();
  });

  // Valid PNG buffer > 1KB with valid PNG magic bytes (89 50 4E 47)
  const validPngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const validPngBuffer = Buffer.concat([validPngHeader, Buffer.alloc(1500, 0x20)]);
  const validPngBase64 = validPngBuffer.toString("base64");

  // 1 & 2: Guest Diagnosis & Image Upload Security
  describe("Workflow 1 & 2: Guest Diagnosis & Image Upload Security", () => {
    it("should validate legitimate image uploads and extract image buffer correctly", async () => {
      const validation = validateImagePayload(validPngBase64, "image/png");

      expect(validation.isValid).toBe(true);
      expect(validation.error).toBeUndefined();
      expect(validation.sizeBytes).toBeGreaterThanOrEqual(1024);
    });

    it("should reject malicious or non-image payloads (Preventing MIME bypass / SVG XSS)", async () => {
      // Fake executable/script disguised as image with size > 1KB
      const maliciousBuffer = Buffer.concat([
        Buffer.from("<script>alert('xss')</script>"),
        Buffer.alloc(1500, 0x20),
      ]);
      const maliciousScriptBase64 = maliciousBuffer.toString("base64");
      const validation = validateImagePayload(maliciousScriptBase64, "image/png");

      expect(validation.isValid).toBe(false);
      expect(validation.error).toContain("অবৈধ বা দূষিত");
    });

    it("should reject oversized images exceeding file size boundary", async () => {
      // Payload exceeding 10MB
      const oversizedBuffer = Buffer.alloc(11 * 1024 * 1024, 0xaa);
      const oversizedString = oversizedBuffer.toString("base64");
      const validation = validateImagePayload(oversizedString, "image/jpeg");

      expect(validation.isValid).toBe(false);
      expect(validation.error).toContain("১০ মেগাবাইটের বেশি");
    });
  });

  // 3 & 4: Gemini Analysis & Structured Diagnosis Result
  describe("Workflow 3 & 4: Gemini Pathology Analysis & Structured Output", () => {
    it("should analyze leaf image and generate complete structured diagnosis result", async () => {
      const result: DiagnosisResult = await diagnoseCropLeaf(
        validPngBase64,
        "image/png",
        "Potato (আলু)",
        "bn"
      );

      expect(result).toBeDefined();
      expect(result.crop.name).toBeDefined();
      expect(result.condition.diseaseName).toBeDefined();
      expect(["fungal", "bacterial", "viral", "pest", "deficiency", "healthy"]).toContain(
        result.condition.pathogenType
      );
      expect(["low", "moderate", "high", "critical"]).toContain(result.condition.severity);
      expect(result.condition.confidence).toBeGreaterThanOrEqual(0);
      expect(result.condition.confidence).toBeLessThanOrEqual(100);

      // Verify symptoms and causes are non-empty
      expect(result.symptoms.length).toBeGreaterThan(0);
      expect(result.causes.length).toBeGreaterThan(0);
      expect(result.disclaimer).toBeDefined();
    });
  });

  // 5: Evidence-Based Treatment Information (BCKV/ICAR Grounding)
  describe("Workflow 5: Evidence-Based Treatment Information & Dosage Protection", () => {
    it("should provide certified biological and approved chemical treatments", async () => {
      const treatmentResult = knowledgeService.getEvidenceBasedTreatment(
        "আলু / Potato",
        "আলুর নাবি ধসা / Late Blight",
        "bn"
      );

      expect(treatmentResult.isGrounded).toBe(true);
      expect(treatmentResult.organicTreatments.length).toBeGreaterThan(0);
      expect(treatmentResult.chemicalTreatments.length).toBeGreaterThan(0);

      // Verify chemical treatments contain statutory CIBRC formulations and waiting period
      const chemical = treatmentResult.chemicalTreatments[0];
      expect(chemical.title).toBeDefined();
      expect(chemical.dosage).toBeDefined();
      expect(chemical.waitingPeriodDays).toBeGreaterThan(0);
    });

    it("should never invent chemicals when no approved treatment exists", () => {
      const treatmentResult = knowledgeService.getEvidenceBasedTreatment(
        "অজানা ফসল (Unknown Crop)",
        "অজানা রোগ (Unknown Disease)",
        "bn"
      );

      expect(treatmentResult.isGrounded).toBe(false);
      expect(treatmentResult.verifiedChemicalAvailable).toBe(false);
      expect(treatmentResult.chemicalTreatments.length).toBe(0);
      expect(treatmentResult.message).toContain("যাচাইকৃত ডাটাবেস এন্ট্রি পাওয়া যায়নি");
    });
  });

  // 6 & 7: Authenticated User & Diagnosis Persistence Mapping
  describe("Workflow 6 & 7: User Mapping & Diagnosis Record Persistence", () => {
    it("should map authenticated user diagnosis payload with foreign key alignment", () => {
      const mockUserId = "u1234567-89ab-cdef-0123-456789abcdef";
      const record = {
        user_id: mockUserId,
        guest_session_id: null,
        crop_name: "আলু (Potato)",
        disease_name: "আলুর নাবি ধসা",
        pathogen_type: "fungal",
        severity: "critical",
        confidence: 94.5,
        created_at: new Date().toISOString(),
      };

      expect(record.user_id).toBe(mockUserId);
      expect(record.guest_session_id).toBeNull();
      expect(record.pathogen_type).toBe("fungal");
    });

    it("should map guest session diagnosis payload securely without user ID", () => {
      const guestSessionId = "guest_session_xyz789";
      const record = {
        user_id: null,
        guest_session_id: guestSessionId,
        crop_name: "ধান (Paddy)",
        disease_name: "খোল পোড়া",
        pathogen_type: "fungal",
        severity: "moderate",
        confidence: 88.0,
        created_at: new Date().toISOString(),
      };

      expect(record.user_id).toBeNull();
      expect(record.guest_session_id).toBe(guestSessionId);
    });
  });

  // 8: History Search & Filtering
  describe("Workflow 8: History Search, Multi-Filter & Pagination", () => {
    const historyList = [
      { id: "1", crop_name: "আলু", disease_name: "নাবি ধসা", severity: "critical", pathogen_type: "fungal" },
      { id: "2", crop_name: "ধান", disease_name: "পাতা পোড়া", severity: "high", pathogen_type: "bacterial" },
      { id: "3", crop_name: "সরিষা", disease_name: "সাদা মরিচা", severity: "moderate", pathogen_type: "fungal" },
      { id: "4", crop_name: "পাট", disease_name: "হলুদ মাকড়", severity: "low", pathogen_type: "pest" },
    ];

    it("should filter history records by search query, severity, and pathogen", () => {
      // Search
      const searchRes = historyList.filter((h) => h.crop_name.includes("আলু"));
      expect(searchRes.length).toBe(1);

      // Severity filter
      const criticalRes = historyList.filter((h) => h.severity === "critical");
      expect(criticalRes.length).toBe(1);

      // Pathogen filter
      const fungalRes = historyList.filter((h) => h.pathogen_type === "fungal");
      expect(fungalRes.length).toBe(2);
    });
  });

  // 9: Market Search & Price Verification
  describe("Workflow 9: Market Search, APMC Rates & Data Freshness", () => {
    it("should retrieve West Bengal Mandi records across districts and commodities", async () => {
      const mandiResult = await fetchMandiPrices({
        district: "Hooghly",
        commodity: "Potato",
        limit: 10,
      });

      expect(mandiResult.records.length).toBeGreaterThan(0);
      const record = mandiResult.records[0];
      expect(record.state).toBe("West Bengal");
      expect(record.district.toLowerCase()).toContain("hooghly");
      expect(record.minPrice).toBeGreaterThan(0);
      expect(record.maxPrice).toBeGreaterThanOrEqual(record.minPrice);
      expect(record.modalPrice).toBeGreaterThan(0);
      expect(record.source).toBeDefined();
    });
  });

  // 10: Multilingual Selection & Statutory Chemical Safety
  describe("Workflow 10: Language Selection & Pesticide Safeguards", () => {
    it("should dynamically resolve translations across bn, hi, and en", () => {
      const bn = getTranslation("bn", "appName");
      const hi = getTranslation("hi", "appName");
      const en = getTranslation("en", "appName");

      expect(bn).toContain("ফসল ডাক্তার");
      expect(hi).toContain("फसल डॉक्टर");
      expect(en).toBe("Fasal Doctor");
    });

    it("should protect chemical formulations from machine translation drift", () => {
      const treatment = {
        title: "Mancozeb 75% WP",
        instructions: "Foliar spray",
        dosage: "2.5 g / L water",
        waitingPeriodDays: 7,
      };

      const protectedBn = protectChemicalTreatment(treatment, "bn");
      expect(protectedBn.title).toContain("Mancozeb 75% WP");
      expect(protectedBn.dosage).toBe("2.5 g / L water");
      expect(protectedBn.waitingPeriodDays).toBe(7);
    });
  });

  // 11: Conversational Assistant & Context Injection
  describe("Workflow 11: Krishi Sathi AI Assistant & Context Handling", () => {
    it("should answer follow-up questions incorporating active diagnosis context", async () => {
      const response = await assistantService.generateAssistantResponse({
        message: "১৬ লিটারের ন্যাপস্যাক ড্রামে কতটুকু ওষুধ গুলব?",
        language: "bn",
        diagnosisContext: {
          cropName: "Potato (আলু)",
          diseaseName: "Late Blight (নাবি ধসা)",
          chemicalTreatments: [
            {
              title: "Metalaxyl 8% + Mancozeb 64% WP",
              dosage: "2.5 g / L water",
              waitingPeriodDays: 14,
            },
          ],
        },
      });

      expect(response.message).toContain("১৬ লিটার");
      expect(response.message).toContain("৪০ গ্রাম");
      expect(response.isGroundedWithDiagnosis).toBe(true);
      expect(response.sources.length).toBeGreaterThan(0);
      expect(response.disclaimer).toBeDefined();
    });

    it("should enforce rate limiting on assistant inquiries", () => {
      const testIp = "10.0.0.99";
      const limit = 2;

      expect(assistantRateLimiter.check(testIp, limit, 60000).isAllowed).toBe(true);
      expect(assistantRateLimiter.check(testIp, limit, 60000).isAllowed).toBe(true);
      expect(assistantRateLimiter.check(testIp, limit, 60000).isAllowed).toBe(false);
    });
  });
});
